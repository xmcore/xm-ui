import { createRectCache } from "../rect-cache";
import { initCanvasUiBase, createFullscreenQuad, linkGlProgram } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, bindStandardObservers } from "../shared/glCanvasLifecycle";
import { createGlTarget, createGlDoubleTarget, disposeGlTarget, type GlRenderTarget, type GlDoubleTarget } from "../shared/glTargets";
import { DEFAULTS, BLUR_KERNEL, HEIGHT_RES, NOISE_RES, type FrostOptions, type FrostElements, type FrostInstance } from "./FrostTypes";
import { VERT, FRAG_NOISE, FRAG_HEIGHT, FRAG_BLUR, FRAG_POINTER, buildBlurWeights } from "./FrostShaders";
import { FRAG_FROST, FRAG_OUTPUT } from "./FrostOutputShader";
export * from "./FrostTypes";

export function createFrost(elements: FrostElements, options: FrostOptions = {}): FrostInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;
  let contentDirty = false, wake = () => {};
  const base = initCanvasUiBase(source, content, output, {
    onPaintDirty: () => { contentDirty = true; blurDirty = true; wake(); },
  });
  if (!base) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, contentTexture } = base;
  const quad = createFullscreenQuad(gl);
  const halfFloat = Boolean(gl.getExtension("EXT_color_buffer_half_float") || gl.getExtension("EXT_color_buffer_float"));

  const noiseProgram = linkGlProgram(gl, VERT, FRAG_NOISE, "FrostNoise");
  const heightProgram = linkGlProgram(gl, VERT, FRAG_HEIGHT, "FrostHeight");
  const blurProgram = linkGlProgram(gl, VERT, FRAG_BLUR.replace("__BLUR_WEIGHTS__", buildBlurWeights(BLUR_KERNEL)), "FrostBlur");
  const pointerProgram = linkGlProgram(gl, VERT, FRAG_POINTER, "FrostPointer");
  const frostProgram = linkGlProgram(gl, VERT, FRAG_FROST, "FrostMain");
  const outputProgram = linkGlProgram(gl, VERT, FRAG_OUTPUT, "FrostOutput");
  const passes = [noiseProgram, heightProgram, blurProgram, pointerProgram, frostProgram, outputProgram];

  let frostTarget: GlRenderTarget | null = null, blurA: GlRenderTarget | null = null, blurB: GlRenderTarget | null = null;
  let pointer: GlDoubleTarget | null = null;
  const heightTarget = createGlTarget(gl, HEIGHT_RES, HEIGHT_RES, { wrap: gl.REPEAT });
  const noiseTarget = createGlTarget(gl, NOISE_RES, NOISE_RES, { wrap: gl.REPEAT });

  function blit(target: GlRenderTarget | null) {
    if (target) { gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo); gl.viewport(0, 0, target.width, target.height); }
    else { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, output.width, output.height); }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function bindTex(texture: WebGLTexture, unit: number): number {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); return unit;
  }

  gl.useProgram(heightProgram.program); blit(heightTarget);
  gl.useProgram(noiseProgram.program); blit(noiseTarget);
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

  let blurDirty = true, targetsReady = false;
  function rebuildTargets() {
    const w = Math.max(output.width, 1), h = Math.max(output.height, 1);
    const blurScale = 0.35 * Math.min(Math.max(config.quality, 0.25), 1);
    const bw = Math.max(1, Math.round(w * blurScale)), bh = Math.max(1, Math.round(h * blurScale));
    if (frostTarget) disposeGlTarget(gl, frostTarget);
    if (blurA) disposeGlTarget(gl, blurA);
    if (blurB) disposeGlTarget(gl, blurB);
    pointer?.dispose();
    frostTarget = createGlTarget(gl, w, h); blurA = createGlTarget(gl, bw, bh); blurB = createGlTarget(gl, bw, bh);
    pointer = createGlDoubleTarget(gl, Math.max(1, Math.round(w * 0.5)), Math.max(1, Math.round(h * 0.5)),
      halfFloat ? { internalFormat: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT } : {});
    targetsReady = true; blurDirty = true;
  }
  function syncCanvasSize() {
    const prevW = output.width, prevH = output.height;
    syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content);
    if (!targetsReady || output.width !== prevW || output.height !== prevH) rebuildTargets();
    else blurDirty = true;
  }
  function uploadContent() {
    if (!htmlInCanvas || !contentDirty) return;
    contentDirty = false;
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    sourceCtx!.clearRect(0, 0, source.width, source.height);
    blurDirty = true;
  }
  function renderBlur() {
    if (!blurDirty || !htmlInCanvas || !blurA || !blurB) return;
    blurDirty = false;
    gl.useProgram(blurProgram.program);
    gl.uniform2f(blurProgram.uniforms.uTexelSize, 1 / blurA.width, 1 / blurA.height);
    gl.uniform1i(blurProgram.uniforms.uScene, bindTex(contentTexture, 0));
    gl.uniform2f(blurProgram.uniforms.uStep, 0, 1); gl.uniform1f(blurProgram.uniforms.uFlipY, 1); blit(blurA);
    gl.uniform1i(blurProgram.uniforms.uScene, bindTex(blurA.texture, 0));
    gl.uniform2f(blurProgram.uniforms.uStep, 1, 0); gl.uniform1f(blurProgram.uniforms.uFlipY, 0); blit(blurB);
  }

  let pointerOn = false, pointerX = 0.5, pointerY = 0.5, prevPointerX = 0.5, prevPointerY = 0.5;
  let lastScrollX = 0, lastScrollY = 0, queuedMelts: Array<[number, number]> = [];
  function renderPointer() {
    if (!pointer) return;
    const cssW = Math.max(output.clientWidth, 1), cssH = Math.max(output.clientHeight, 1);
    const sx = content.scrollLeft, sy = content.scrollTop;
    const pu = pointerProgram.uniforms;
    gl.useProgram(pointerProgram.program);
    gl.uniform1i(pu.uBack, bindTex(pointer.read.texture, 0));
    gl.uniform1i(pu.uNoise, bindTex(noiseTarget.texture, 1));
    gl.uniform1f(pu.uAspect, output.width / Math.max(output.height, 1));
    gl.uniform2f(pu.uBackShift, (sx - lastScrollX) / cssW, -(sy - lastScrollY) / cssH);
    gl.uniform2f(pu.uScroll, sx / cssW, -sy / cssH);
    gl.uniform1f(pu.uTextureScale, config.textureScale); gl.uniform1f(pu.uDecay, config.refreeze * 0.001);
    gl.uniform1f(pu.uMeltNoise, config.meltNoise); gl.uniform1f(pu.uMeltStrength, config.meltStrength * 0.2);
    gl.uniform1f(pu.uRadius, config.meltRadius); gl.uniform1f(pu.uEdgeFade, config.meltEdges ? 0 : config.edgeFade);
    if (queuedMelts.length > 0) {
      for (const [mx, my] of queuedMelts) {
        gl.uniform2f(pu.uPoint, mx, 1 - my); gl.uniform2f(pu.uPrevPoint, mx, 1 - my); gl.uniform1f(pu.uTouching, 1);
        blit(pointer.write); pointer.swap();
        gl.uniform1i(pu.uBack, bindTex(pointer.read.texture, 0)); gl.uniform2f(pu.uBackShift, 0, 0);
      }
      queuedMelts = [];
    } else {
      gl.uniform2f(pu.uPoint, pointerX, 1 - pointerY); gl.uniform2f(pu.uPrevPoint, prevPointerX, 1 - prevPointerY);
      gl.uniform1f(pu.uTouching, pointerOn ? 1 : 0); blit(pointer.write); pointer.swap();
    }
    lastScrollX = sx; lastScrollY = sy; prevPointerX = pointerX; prevPointerY = pointerY;
  }

  let raf = 0, destroyed = false, running = false, visible = true, activeUntil = 0, introStart = performance.now(), reducedMotion = false;
  const introProgress = (now: number) => {
    const ms = Math.max(config.introDuration, 0) * 1000;
    if (ms <= 0 || reducedMotion) return 1;
    const t = Math.min(Math.max((now - introStart) / ms, 0), 1); return t * t * (3 - 2 * t);
  };
  const refreezeDelayMs = () => config.refreeze <= 0 ? 400 : Math.min(20000, Math.max(1500, 12000 / Math.max(config.refreeze, 0.2)));

  function renderFrost(now: number) {
    if (!frostTarget || !pointer || !blurB) return;
    const cssW = Math.max(output.clientWidth, 1), cssH = Math.max(output.clientHeight, 1), fu = frostProgram.uniforms;
    gl.useProgram(frostProgram.program);
    gl.uniform1i(fu.uContent, bindTex(contentTexture, 0)); gl.uniform1i(fu.uBlur, bindTex(blurB.texture, 1));
    gl.uniform1i(fu.uNoise, bindTex(noiseTarget.texture, 2)); gl.uniform1i(fu.uPointer, bindTex(pointer.read.texture, 3));
    gl.uniform2f(fu.uScroll, content.scrollLeft / cssW, -content.scrollTop / cssH);
    gl.uniform1f(fu.uAspect, output.width / Math.max(output.height, 1)); gl.uniform1f(fu.uTextureScale, config.textureScale);
    gl.uniform1f(fu.uMeltEdges, config.meltEdges ? 1 : 0); gl.uniform1f(fu.uIntro, introProgress(now));
    gl.uniform1f(fu.uHighlight, config.highlight); gl.uniform1f(fu.uStrength, config.strength);
    gl.uniform1f(fu.uFrost, config.frost); gl.uniform1f(fu.uContrast, config.contrast);
    gl.uniform1f(fu.uCrispness, config.crispness); gl.uniform1f(fu.uHaze, config.haze);
    gl.uniform3f(fu.uTintThin, config.tintThin[0], config.tintThin[1], config.tintThin[2]);
    gl.uniform3f(fu.uTintThick, config.tintThick[0], config.tintThick[1], config.tintThick[2]);
    gl.uniform1f(fu.uTintStrength, config.tintStrength); gl.uniform1f(fu.uHighlightStrength, config.highlightStrength);
    gl.uniform1f(fu.uSaturation, config.saturation); gl.uniform1f(fu.uBrightness, config.brightness);
    gl.uniform1f(fu.uShimmer, config.shimmer); gl.uniform1f(fu.uTime, now / 1000);
    gl.uniform1f(fu.uOpacity, Math.min(Math.max(config.opacity, 0), 1));
    gl.uniform1f(fu.uHasContent, htmlInCanvas ? 1 : 0);
    blit(frostTarget);
  }
  function renderOutput() {
    if (!frostTarget) return;
    const dpr = output.width / Math.max(output.clientWidth, 1), ou = outputProgram.uniforms;
    gl.useProgram(outputProgram.program);
    gl.uniform1i(ou.uFrost, bindTex(frostTarget.texture, 0)); gl.uniform1i(ou.uHeights, bindTex(heightTarget.texture, 2));
    gl.uniform1f(ou.uIor, Math.max(config.ior, 1.01)); gl.uniform1f(ou.uRefraction, config.refraction);
    gl.uniform1f(ou.uDetail, config.detail); gl.uniform1f(ou.uTextureScale, config.textureScale);
    gl.uniform1f(ou.uFresnel, config.fresnel);
    gl.uniform2f(ou.uScrollPx, content.scrollLeft * dpr, -content.scrollTop * dpr);
    gl.uniform1f(ou.uHasContent, htmlInCanvas ? 1 : 0); gl.uniform1f(ou.uFallbackAlpha, 0.85);
    blit(null);
  }
  function frame(now: number) {
    if (destroyed) return;
    if (!visible) { running = false; return; }
    uploadContent(); renderBlur(); renderPointer(); renderFrost(now); renderOutput();
    const introLive = introProgress(now) < 1;
    const shimmerLive = !reducedMotion && config.shimmer > 0.001;
    if (!introLive && !shimmerLive && !pointerOn && now >= activeUntil && queuedMelts.length === 0 && !contentDirty) { running = false; return; }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!destroyed && !running && visible) { running = true; raf = requestAnimationFrame(frame); } }
  wake = start; syncCanvasSize();

  const rectCache = createRectCache(output);
  const listenTarget = output.parentElement ?? output;
  function onPointerMove(event: PointerEvent) {
    if (reducedMotion) return;
    const rect = rectCache.current;
    pointerX = (event.clientX - rect.left) / Math.max(rect.width, 1); pointerY = (event.clientY - rect.top) / Math.max(rect.height, 1);
    pointerOn = true; activeUntil = performance.now() + refreezeDelayMs(); start();
  }
  function onPointerLeave() { pointerOn = false; activeUntil = performance.now() + refreezeDelayMs(); start(); }
  function onScroll() { activeUntil = Math.max(activeUntil, performance.now() + 400); if (htmlInCanvas) paintable.requestPaint?.(); start(); }
  listenTarget.addEventListener("pointermove", onPointerMove as EventListener, { passive: true });
  listenTarget.addEventListener("pointerdown", onPointerMove as EventListener, { passive: true });
  listenTarget.addEventListener("pointerleave", onPointerLeave as EventListener);
  listenTarget.addEventListener("pointercancel", onPointerLeave as EventListener);
  content.addEventListener("scroll", onScroll, { passive: true });

  const observers = bindStandardObservers({
    output,
    onResize: () => { syncCanvasSize(); start(); },
    onVisibleChange: (v) => { visible = v; if (v) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = observers.initialReducedMotion;
  start();

  return {
    melt(x, y) { if (reducedMotion) return; queuedMelts.push([x, y]); activeUntil = performance.now() + refreezeDelayMs(); start(); },
    setOptions(next) {
      if (!Object.entries(next).some(([k, v]) => config[k as keyof FrostOptions] !== v)) return;
      const { quality, ...rest } = next;
      const qChanged = quality !== undefined && quality !== config.quality;
      Object.assign(config, rest);
      if (qChanged) { config.quality = quality!; rebuildTargets(); }
      activeUntil = Math.max(activeUntil, performance.now() + 100); start();
    },
    resize() { syncCanvasSize(); start(); },
    destroy() {
      destroyed = true; rectCache.destroy(); cancelAnimationFrame(raf); observers.dispose();
      disposeGlTarget(gl, noiseTarget); disposeGlTarget(gl, heightTarget);
      if (frostTarget) disposeGlTarget(gl, frostTarget);
      if (blurA) disposeGlTarget(gl, blurA);
      if (blurB) disposeGlTarget(gl, blurB);
      pointer?.dispose();
      gl.deleteTexture(contentTexture);
      for (const p of passes) { gl.deleteProgram(p.program); gl.deleteShader(p.vertexShader); gl.deleteShader(p.fragmentShader); }
      gl.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
      content.removeEventListener("scroll", onScroll);
      listenTarget.removeEventListener("pointermove", onPointerMove as EventListener);
      listenTarget.removeEventListener("pointerdown", onPointerMove as EventListener);
      listenTarget.removeEventListener("pointerleave", onPointerLeave as EventListener);
      listenTarget.removeEventListener("pointercancel", onPointerLeave as EventListener);
    },
  };
}
