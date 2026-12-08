import { initCanvasUiWebGL2 } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, bindStandardObservers } from "../shared/glCanvasLifecycle";
import { paintFallbackSnapshot } from "../shared/glFallbackSnapshot";
import { DEFAULTS, MAX_GLYPHS, FALLBACK_CAPTURE_DELAY, type AsciifyOptions, type AsciifyElements, type AsciifyInstance } from "./AsciifyTypes";
import { VERT, FRAG } from "./AsciifyShaders";
import { buildAsciifyTextMask, resolveAsciifyBacking, resolveAsciifyGlyphs } from "./AsciifyMask";
export * from "./AsciifyTypes";

export function createAsciify(elements: AsciifyElements, options: AsciifyOptions = {}): AsciifyInstance | null {
  try { return initializeAsciify(elements, options); }
  catch (error) { console.error("Asciify initialization failed:", error); return null; }
}

function initializeAsciify(elements: AsciifyElements, options: AsciifyOptions): AsciifyInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;
  let destroyed = false, contentDirty = false, wake = () => {};
  const base = initCanvasUiWebGL2(source, content, output, VERT, FRAG, { label: "Asciify", mipmap: true, onPaintDirty: () => { contentDirty = true; scheduleTextMask(); wake(); } });
  if (!base) return null;
  const { gl, paintable, htmlInCanvas, contentTexture, program, uniforms, vertexShader, fragmentShader, quad } = base;

  const textMaskTexture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, textMaskTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

  let fallbackSource: HTMLCanvasElement | null = null;
  let fallbackCaptureTimer = 0, fallbackCaptureDeadline = 0, fallbackScrollCaptureTimer = 0;
  let capturedScrollLeft = 0, capturedScrollTop = 0, fallbackErrorLogged = false, textureUploadErrorLogged = false;
  let maskDirty = false, maskTimer = 0, maskStamp = 0, contentMaxX = 1;
  const maskCanvas = document.createElement("canvas");
  const maskCtx = maskCanvas.getContext("2d");

  function queueFallbackCapture(immediate = false) {
    if (htmlInCanvas || destroyed) return;
    const delay = immediate ? 0 : FALLBACK_CAPTURE_DELAY, deadline = performance.now() + delay;
    if (fallbackCaptureTimer && fallbackCaptureDeadline <= deadline) return;
    window.clearTimeout(fallbackCaptureTimer);
    fallbackCaptureDeadline = deadline;
    fallbackCaptureTimer = window.setTimeout(captureFallback, delay);
  }
  function captureFallback() {
    window.clearTimeout(fallbackCaptureTimer); window.clearTimeout(fallbackScrollCaptureTimer);
    fallbackCaptureTimer = 0; fallbackScrollCaptureTimer = 0;
    try {
      paintFallbackSnapshot(content, source);
      if (destroyed) return;
      fallbackSource = source; capturedScrollLeft = content.scrollLeft; capturedScrollTop = content.scrollTop;
      contentDirty = true; fallbackErrorLogged = false; scheduleTextMask(); wake();
    } catch (error) {
      if (!destroyed && !fallbackErrorLogged) { fallbackErrorLogged = true; console.warn("Asciify could not capture its HTML fallback:", error); }
    }
  }
  function scheduleTextMask() {
    if (maskTimer) return;
    const wait = Math.max(0, 120 - (performance.now() - maskStamp));
    maskTimer = window.setTimeout(() => {
      maskTimer = 0; maskStamp = performance.now();
      maskDirty = buildAsciifyTextMask(content, output, maskCanvas, maskCtx) || maskDirty;
      start();
    }, wait);
  }
  function syncCanvasSize(): boolean {
    const prevW = output.width, prevH = output.height, prevSW = source.width, prevSH = source.height;
    contentMaxX = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).contentMaxX;
    return output.width !== prevW || output.height !== prevH || source.width !== prevSW || source.height !== prevSH;
  }
  syncCanvasSize();

  const probe = document.createElement("canvas"); probe.width = probe.height = 1;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  let backingRgb: [number, number, number] = [1, 1, 1], backingLum = 1;
  const syncBacking = () => { const b = resolveAsciifyBacking(content, probeCtx); backingRgb = b.rgb; backingLum = b.lum; };
  syncBacking();

  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, target: 0 };
  const glyphData = new Uint32Array(MAX_GLYPHS);

  function render() {
    const bitmap = htmlInCanvas ? source : fallbackSource;
    if (bitmap && contentDirty) {
      contentDirty = false;
      try {
        gl.bindTexture(gl.TEXTURE_2D, contentTexture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
        gl.generateMipmap(gl.TEXTURE_2D); textureUploadErrorLogged = false;
      } catch (e) { if (!textureUploadErrorLogged) { textureUploadErrorLogged = true; console.warn("Asciify could not upload its content texture:", e); } }
    }
    if (maskDirty) {
      maskDirty = false;
      gl.bindTexture(gl.TEXTURE_2D, textMaskTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCanvas);
    }
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, contentTexture); gl.uniform1i(uniforms.uContent, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, textMaskTexture); gl.uniform1i(uniforms.uTextMask, 1);
    gl.uniform2f(uniforms.uContentOffset,
      htmlInCanvas ? 0 : (content.scrollLeft - capturedScrollLeft) / Math.max(content.clientWidth, 1),
      htmlInCanvas ? 0 : (content.scrollTop - capturedScrollTop) / Math.max(content.clientHeight, 1),
    );
    gl.uniform2f(uniforms.uResolution, output.width, output.height);
    const dpr = output.width / Math.max(output.clientWidth, 1), glyphCss = Math.max(config.scale, 0.5);
    const dotCss = Math.max(1.25, glyphCss * 0.75), texelsPerCss = htmlInCanvas ? dpr : source.width / Math.max(content.clientWidth, 1);
    gl.uniform1f(uniforms.uDotPx, dotCss * dpr);
    gl.uniform1f(uniforms.uDotLod, Math.max(0, Math.log2((dotCss * Math.max(texelsPerCss, 0.25)) / dpr) - 1));
    gl.uniform1f(uniforms.uGlowAmt, config.glow); gl.uniform1f(uniforms.uAberration, config.aberration);
    const spacing = Math.round(Math.min(Math.max(config.spacing, 0), 3));
    gl.uniform1f(uniforms.uGlyphPx, glyphCss * dpr); gl.uniform1f(uniforms.uSpacing, spacing);
    gl.uniform1f(uniforms.uLod, Math.max(0, Math.log2((5 + 2 * spacing) * glyphCss) - 1));
    gl.uniform1uiv(uniforms["uGlyphs[0]"], glyphData);
    gl.uniform1i(uniforms.uGlyphCount, resolveAsciifyGlyphs(config.glyphs, config.charset, glyphData));
    gl.uniform1f(uniforms.uRadius, Math.max(config.radius, 0.01)); gl.uniform1f(uniforms.uSoftness, config.softness);
    gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y); gl.uniform1f(uniforms.uActive, pointer.active);
    const bg = config.background === "auto" ? backingRgb : config.background;
    gl.uniform3f(uniforms.uBg, bg[0], bg[1], bg[2]); gl.uniform1f(uniforms.uBackingLum, backingLum);
    gl.uniform1f(uniforms.uBgOpacity, config.backgroundOpacity); gl.uniform1f(uniforms.uContrast, Math.max(config.contrast, 0));
    gl.uniform1f(uniforms.uBrightness, config.brightness); gl.uniform1f(uniforms.uInvert, config.invert);
    gl.uniform1f(uniforms.uStrength, config.strength); gl.uniform1f(uniforms.uBase, config.baseStrength);
    gl.uniform1f(uniforms.uMaxX, contentMaxX);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, output.width, output.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, lastTime = performance.now(), running = false, visible = true, reducedMotion = false;
  function frame(now: number) {
    if (destroyed) return;
    if (!visible) { running = false; return; }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30); lastTime = now;
    const ease = reducedMotion ? 1 : 1 - Math.exp(-delta * Math.max(config.followSpeed, 0.5));
    pointer.x += (pointer.tx - pointer.x) * ease; pointer.y += (pointer.ty - pointer.y) * ease;
    pointer.active += (pointer.target - pointer.active) * ease;
    const settled = Math.abs(pointer.tx - pointer.x) < 5e-4 && Math.abs(pointer.ty - pointer.y) < 5e-4 && Math.abs(pointer.target - pointer.active) < 1e-3;
    if (settled) { pointer.x = pointer.tx; pointer.y = pointer.ty; pointer.active = pointer.target; }
    render();
    if (settled && !contentDirty) { running = false; return; }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!destroyed && !running && visible) { running = true; lastTime = performance.now(); raf = requestAnimationFrame(frame); } }
  wake = start; queueFallbackCapture(true);

  let themeTimer = 0, outputRect = output.getBoundingClientRect();
  const refreshOutputRect = () => { outputRect = output.getBoundingClientRect(); };
  function onThemeShift() { syncBacking(); start(); window.clearTimeout(themeTimer); themeTimer = window.setTimeout(() => { syncBacking(); queueFallbackCapture(); start(); }, 300); }
  const themeObserver = new MutationObserver(onThemeShift);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)"); schemeQuery.addEventListener("change", onThemeShift);
  window.addEventListener("resize", refreshOutputRect, { passive: true });
  window.addEventListener("scroll", refreshOutputRect, { capture: true, passive: true });

  const contentObserver = htmlInCanvas ? null : new MutationObserver(() => queueFallbackCapture());
  contentObserver?.observe(content, { attributes: true, attributeFilter: ["class", "hidden", "src", "srcset", "style"], characterData: true, childList: true, subtree: true });
  const onContentScroll = () => {
    if (htmlInCanvas || destroyed) return;
    window.clearTimeout(fallbackScrollCaptureTimer);
    fallbackScrollCaptureTimer = window.setTimeout(captureFallback, FALLBACK_CAPTURE_DELAY);
    start();
  };
  const onFallbackVisualChange = () => queueFallbackCapture();
  const fallbackEvts = ["load", "loadeddata", "focusin", "focusout", "input", "change", "transitionend", "transitioncancel", "animationend"];
  if (!htmlInCanvas) {
    content.addEventListener("scroll", onContentScroll, { capture: true, passive: true });
    for (const ev of fallbackEvts) content.addEventListener(ev, onFallbackVisualChange, true);
    document.fonts?.addEventListener("loadingdone", onFallbackVisualChange);
  }
  const listenTarget = output.parentElement ?? output;
  const onPointerMove = (e: PointerEvent) => {
    pointer.tx = (e.clientX - outputRect.left) / Math.max(outputRect.width, 1);
    pointer.ty = 1 - (e.clientY - outputRect.top) / Math.max(outputRect.height, 1);
    pointer.target = 1; queueFallbackCapture(); start();
  };
  const onPointerLeave = () => { pointer.target = 0; queueFallbackCapture(); start(); };
  listenTarget.addEventListener("pointermove", onPointerMove, { passive: true });
  listenTarget.addEventListener("pointerleave", onPointerLeave, { passive: true });
  content.addEventListener("scroll", scheduleTextMask, { capture: true, passive: true });

  const observers = bindStandardObservers({
    output, content,
    onResize: () => { refreshOutputRect(); if (syncCanvasSize()) queueFallbackCapture(); start(); },
    onVisibleChange: (v) => { visible = v; if (v) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = observers.initialReducedMotion;
  start();

  return {
    setOptions(next) {
      const changed = Object.entries(next).some(([k, v]) => {
        const p = config[k as keyof typeof config];
        return Array.isArray(v) && Array.isArray(p) ? v.length !== p.length || v.some((x, i) => x !== p[i]) : p !== v;
      });
      if (!changed) { Object.assign(config, next); return; }
      Object.assign(config, next); syncBacking(); scheduleTextMask(); start();
    },
    resize() { syncCanvasSize(); syncBacking(); queueFallbackCapture(); scheduleTextMask(); start(); },
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); observers.dispose(); themeObserver.disconnect(); contentObserver?.disconnect();
      window.clearTimeout(themeTimer); window.clearTimeout(fallbackCaptureTimer); window.clearTimeout(fallbackScrollCaptureTimer); window.clearTimeout(maskTimer);
      window.removeEventListener("resize", refreshOutputRect); window.removeEventListener("scroll", refreshOutputRect, true);
      schemeQuery.removeEventListener("change", onThemeShift);
      listenTarget.removeEventListener("pointermove", onPointerMove); listenTarget.removeEventListener("pointerleave", onPointerLeave);
      content.removeEventListener("scroll", onContentScroll, true); content.removeEventListener("scroll", scheduleTextMask, { capture: true });
      for (const ev of fallbackEvts) content.removeEventListener(ev, onFallbackVisualChange, true);
      document.fonts?.removeEventListener("loadingdone", onFallbackVisualChange);
      gl.deleteTexture(contentTexture); gl.deleteTexture(textMaskTexture);
      gl.deleteProgram(program); gl.deleteShader(vertexShader); gl.deleteShader(fragmentShader); gl.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
