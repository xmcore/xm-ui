import { createRectCache } from "../rect-cache";
import { initCanvasUiBase, linkGlProgram, supportsHtmlInCanvas } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, uploadHtmlContentTexture, bindStandardObservers } from "../shared/glCanvasLifecycle";
import type { GlRenderTarget as Target } from "../shared/glTargets";
import { DEFAULTS, DT, srgbToLinear, type LiquidOptions, type LiquidElements, type LiquidInstance } from "./LiquidTypes";
import { VERT, FRAG_DISPLAY, FRAG_SPLAT, FRAG_ADVECT, FRAG_CLEAR, FRAG_DIVERGENCE, FRAG_CURL, FRAG_VORTICITY, FRAG_PRESSURE, FRAG_GRADIENT } from "./LiquidShaders";
import { stepLiquidSim, createLiquidTargets, releaseLiquidTargets, type LiquidProgram as Program, type LiquidTargets as FluidTargets } from "./LiquidSim";
export * from "./LiquidTypes";
export * from "./LiquidShaders";
export { supportsHtmlInCanvas };
export function createLiquid(
  elements: LiquidElements,
  options: LiquidOptions = {},
): LiquidInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;
  let contentDirty = false;
  let wake = () => {};
  const glBase = initCanvasUiBase(source, content, output, {
    mipmap: false,
    onPaintDirty: () => { contentDirty = true; wake(); },
  });
  if (!glBase) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, contentTexture } = glBase;
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) return null;
  const supportsLinear = Boolean(gl.getExtension("OES_texture_float_linear"));
  const filtering = supportsLinear ? gl.LINEAR : gl.NEAREST;
  const shaders: WebGLShader[] = [];
  const programs: WebGLProgram[] = [];
  function createProgram(fragSource: string): Program {
    const l = linkGlProgram(gl!, VERT, fragSource, "Liquid");
    shaders.push(l.vertexShader, l.fragmentShader); programs.push(l.program);
    return { program: l.program, uniforms: l.uniforms };
  }
  const displayProgram = createProgram(FRAG_DISPLAY), splatProgram = createProgram(FRAG_SPLAT);
  const advectProgram = createProgram(FRAG_ADVECT), clearProgram = createProgram(FRAG_CLEAR);
  const divergenceProgram = createProgram(FRAG_DIVERGENCE), curlProgram = createProgram(FRAG_CURL);
  const vorticityProgram = createProgram(FRAG_VORTICITY), pressureProgram = createProgram(FRAG_PRESSURE);
  const gradientProgram = createProgram(FRAG_GRADIENT);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  let contentMaxX = 1;
  let fluidTargets = createLiquidTargets(gl!, config.simResolution, config.dyeResolution, filtering);
  function rebuildFluidTargets(simResolution: number, dyeResolution: number) {
    const next = createLiquidTargets(gl!, simResolution, dyeResolution, filtering);
    const previous = fluidTargets;
    fluidTargets = next;
    releaseLiquidTargets(gl!, previous);
  }
  let texelX = 0;
  let texelY = 0;
  function updateTexelSize() {
    const width = Math.max(output.clientWidth, 1);
    const height = Math.max(output.clientHeight, 1);
    texelX = 1 / (config.simResolution * (width / (height + 400)));
    texelY = 1 / config.simResolution;
  }
  function syncCanvasSize() {
    contentMaxX = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).contentMaxX;
    const simRes = Math.max(32, Math.round(config.simResolution)), dyeRes = Math.max(64, Math.round(config.dyeResolution));
    if (!fluidTargets) fluidTargets = createLiquidTargets(gl!, simRes, dyeRes, filtering);
    else rebuildFluidTargets(simRes, dyeRes);
    updateTexelSize();
  }
  syncCanvasSize();
  function uploadContent() {
    if (!contentDirty) return;
    if (uploadHtmlContentTexture(gl!, contentTexture, source, sourceCtx, htmlInCanvas)) contentDirty = false;
  }
  function blit(target: Target | null) {
    if (target) {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, target.fbo);
      gl!.viewport(0, 0, target.width, target.height);
    } else {
      gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
      gl!.viewport(0, 0, output.width, output.height);
    }
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
  }
  function bindTexture(texture: WebGLTexture, unit: number): number {
    gl!.activeTexture(gl!.TEXTURE0 + unit);
    gl!.bindTexture(gl!.TEXTURE_2D, texture);
    return unit;
  }
  function applySplat(x: number, y: number, dx: number, dy: number) {
    const aspect = output.clientWidth / Math.max(output.clientHeight, 1);
    const radius = config.radius / 100;
    gl!.useProgram(splatProgram.program);
    gl!.uniform1i(splatProgram.uniforms.uTarget, bindTexture(fluidTargets.velocity.read.texture, 0));
    gl!.uniform1f(splatProgram.uniforms.uAspect, aspect);
    gl!.uniform2f(splatProgram.uniforms.uPoint, x, y);
    gl!.uniform3f(splatProgram.uniforms.uColor, dx, dy, 10);
    gl!.uniform1f(splatProgram.uniforms.uRadius, radius);
    blit(fluidTargets.velocity.write);
    fluidTargets.velocity.swap();
    gl!.uniform1i(splatProgram.uniforms.uTarget, bindTexture(fluidTargets.dye.read.texture, 0));
    blit(fluidTargets.dye.write);
    fluidTargets.dye.swap();
  }
  function step(delta: number) {
    if (!fluidTargets) return;
    stepLiquidSim(gl!, fluidTargets, { curl: curlProgram, vorticity: vorticityProgram, divergence: divergenceProgram, clear: clearProgram, pressure: pressureProgram, gradient: gradientProgram, advect: advectProgram }, config, delta, texelX, texelY, blit, bindTexture);
  }
  function render() {
    uploadContent();
    gl!.useProgram(displayProgram.program);
    gl!.uniform1i(displayProgram.uniforms.uContent, bindTexture(contentTexture, 0));
    gl!.uniform1i(displayProgram.uniforms.uFluid, bindTexture(fluidTargets.dye.read.texture, 1));
    gl!.uniform3f(displayProgram.uniforms.uColor, srgbToLinear(config.color[0]), srgbToLinear(config.color[1]), srgbToLinear(config.color[2]));
    gl!.uniform1f(displayProgram.uniforms.uDistortion, config.distortion);
    gl!.uniform1f(displayProgram.uniforms.uIntensity, config.intensity);
    gl!.uniform1f(displayProgram.uniforms.uBlend, config.blend);
    gl!.uniform1f(displayProgram.uniforms.uRainbow, config.rainbow ? 1 : 0);
    gl!.uniform1f(displayProgram.uniforms.uHasContent, htmlInCanvas ? 1 : 0);
    blit(null);
  }
  const queued: Array<[number, number, number, number]> = [];
  let raf = 0;
  let lastTime = performance.now();
  let destroyed = false;
  let running = false;
  let visible = true;
  let idleAt = 0;
  function idleDelayMs() {
    const dissipation = Math.min(config.densityDissipation, 0.999);
    const frames = Math.log(1e-7) / Math.log(dissipation);
    return (frames / 60) * 1000;
  }
  function frame(now: number) {
    if (destroyed) return;
    if (!visible) {
      running = false;
      return;
    }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    if (queued.length > 0) {
      idleAt = now + idleDelayMs();
      while (queued.length > 0) {
        const [x, y, dx, dy] = queued.pop()!;
        applySplat(x, y, dx, dy);
      }
    }
    step(delta);
    render();
    if (now >= idleAt && !contentDirty) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  }
  function start() {
    if (destroyed || running || !visible) return;
    running = true;
    lastTime = performance.now();
    raf = requestAnimationFrame(frame);
  }
  wake = start;
  start();
  let reducedMotion = false;
  const pointers = new Map<number, { x: number; y: number }>();
  const rectCache = createRectCache(output);
  function onPointerMove(event: PointerEvent) {
    if (reducedMotion) return;
    const rect = rectCache.current;
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    if (px < 0 || px > rect.width || py < 0 || py > rect.height) {
      pointers.delete(event.pointerId);
      return;
    }
    const previous = pointers.get(event.pointerId);
    pointers.set(event.pointerId, { x: px, y: py });
    if (!previous) return;
    const dx = (px - previous.x) * config.force;
    const dy = -(py - previous.y) * config.force;
    queued.push([px / rect.width, 1 - py / rect.height, dx, dy]);
    start();
  }
  function onPointerDown(event: PointerEvent) {
    if (reducedMotion) return;
    const rect = output.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < 0 || x > rect.width || y < 0 || y > rect.height) return;
    pointers.set(event.pointerId, { x, y });
    queued.push([x / rect.width, 1 - y / rect.height, 1, 1]);
    start();
  }
  function onPointerLeave(event: PointerEvent) {
    pointers.delete(event.pointerId);
  }
  const listenTarget = window;
  listenTarget.addEventListener("pointerdown", onPointerDown as EventListener, {
    passive: true,
  });
  listenTarget.addEventListener("pointermove", onPointerMove as EventListener, { passive: true });
  listenTarget.addEventListener(
    "pointerup",
    onPointerLeave as EventListener,
    { passive: true },
  );
  listenTarget.addEventListener(
    "pointerleave",
    onPointerLeave as EventListener,
  );
  listenTarget.addEventListener(
    "pointercancel",
    onPointerLeave as EventListener,
  );
  const lifecycle = bindStandardObservers({
    output, content,
    onResize: () => { syncCanvasSize(); start(); },
    onVisibleChange: (v) => { visible = v; if (visible) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = lifecycle.initialReducedMotion;
  return {
    splat(x, y, dx, dy) {
      if (reducedMotion) return;
      queued.push([x, y, dx, dy]);
      start();
    },
    setOptions(next) {
      if (
        !Object.entries(next).some(
          ([key, value]) => config[key as keyof LiquidOptions] !== value,
        )
      )
        return;
      const simResolution = next.simResolution ?? config.simResolution;
      const dyeResolution = next.dyeResolution ?? config.dyeResolution;
      const resolutionChanged =
        simResolution !== config.simResolution ||
        dyeResolution !== config.dyeResolution;
      if (resolutionChanged) {
        rebuildFluidTargets(simResolution, dyeResolution);
        config.simResolution = simResolution;
        config.dyeResolution = dyeResolution;
        updateTexelSize();
      }
      Object.assign(config, next);
      start();
    },
    resize() {
      syncCanvasSize();
      start();
    },
    destroy() {
      destroyed = true;
      rectCache.destroy();
      cancelAnimationFrame(raf);
      lifecycle.dispose();
      releaseLiquidTargets(gl!, fluidTargets);
      gl!.deleteTexture(contentTexture);
      programs.forEach((program) => gl!.deleteProgram(program));
      shaders.forEach((shader) => gl!.deleteShader(shader));
      gl!.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
      listenTarget.removeEventListener(
        "pointerdown",
        onPointerDown as EventListener,
      );
      listenTarget.removeEventListener(
        "pointermove",
        onPointerMove as EventListener,
      );
      listenTarget.removeEventListener(
        "pointerup",
        onPointerLeave as EventListener,
      );
      listenTarget.removeEventListener(
        "pointerleave",
        onPointerLeave as EventListener,
      );
      listenTarget.removeEventListener(
        "pointercancel",
        onPointerLeave as EventListener,
      );
    },
  };
}
