import { linkGlProgram } from "../shared/glVanillaUtils";
import { bindStandardObservers } from "../shared/glCanvasLifecycle";
import {
  DEFAULTS, FADE_OUT_S, MAX_GLYPHS, FALLBACK_CAPTURE_DELAY,
  type AsciiSweepOptions, type AsciiSweepElements, type AsciiSweepInstance,
} from "./AsciiSweepTypes";
import { VERT, FRAG } from "./AsciiSweepShaders";
import { createSlotStates, resolveSweepBacking, resolveSweepGlyphs } from "./AsciiSweepSlots";
export * from "./AsciiSweepTypes";

export function createAsciiSweep(elements: AsciiSweepElements, options: AsciiSweepOptions = {}): AsciiSweepInstance | null {
  try { return initializeAsciiSweep(elements, options); }
  catch (error) { console.error("AsciiSweep initialization failed:", error); return null; }
}

function initializeAsciiSweep(elements: AsciiSweepElements, options: AsciiSweepOptions): AsciiSweepInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { slots, output } = elements;
  if (!slots || slots.length !== 2) throw new Error("AsciiSweep needs exactly two slots");

  const gl = output.getContext("webgl2", { alpha: true, depth: false, stencil: false, antialias: false, premultipliedAlpha: true });
  if (!gl || gl.isContextLost()) return null;

  let destroyed = false, wake = () => {};
  const { program, vertexShader, fragmentShader, uniforms } = linkGlProgram(gl, VERT, FRAG, "AsciiSweep");
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const { htmlInCanvas, states, captureFallback, queueCapture, requestCapture, applyStacking, uploadSlot } =
    createSlotStates(gl, slots, () => wake(), () => destroyed);

  let contentMaxX = 1;
  function syncCanvasSize(): boolean {
    let changed = false;
    contentMaxX = Math.min(1, Math.max(0.05, states[0].content.clientWidth / Math.max(output.clientWidth, 1)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(output.clientWidth * dpr)), height = Math.max(1, Math.round(output.clientHeight * dpr));
    if (output.width !== width || output.height !== height) { output.width = width; output.height = height; changed = true; }
    if (htmlInCanvas) {
      for (const state of states) {
        const cssW = Math.max(1, Math.round(state.source.clientWidth)), cssH = Math.max(1, Math.round(state.source.clientHeight));
        if (state.source.width !== cssW * dpr || state.source.height !== cssH * dpr) {
          state.source.width = cssW * dpr; state.source.height = cssH * dpr; changed = true;
        }
        state.paintable.requestPaint?.();
      }
    }
    return changed;
  }
  syncCanvasSize();

  const probe = document.createElement("canvas"); probe.width = probe.height = 1;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  let backingRgb: [number, number, number] = [1, 1, 1], backingLum = 1, inkRgb: [number, number, number] = [0.29, 0.87, 0.5], backgroundCss = "#ffffff";
  const syncBacking = () => {
    const res = resolveSweepBacking(states[0].content, config.background, config.color, probeCtx);
    backingRgb = res.backingRgb; backingLum = res.backingLum; backgroundCss = res.backgroundCss; inkRgb = res.inkRgb;
  };
  syncBacking();

  const glyphData = new Uint32Array(MAX_GLYPHS);
  let currentSlot: 0 | 1 = 0, fromSlot: 0 | 1 = 0, toSlot: 0 | 1 = 1, progress = 0;
  let sweeping = false, sweepStart = 0, sweepClockSet = false, sweepAngle = config.angle;
  let settleFrames = 0, active = 0, fadingOut = false;
  const controlled = () => config.progress >= 0;

  function render(now: number) {
    for (const state of states) uploadSlot(state);
    gl!.useProgram(program);
    gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, states[fromSlot].texture); gl!.uniform1i(uniforms.uFrom, 0);
    gl!.activeTexture(gl!.TEXTURE1); gl!.bindTexture(gl!.TEXTURE_2D, states[toSlot].texture); gl!.uniform1i(uniforms.uTo, 1);
    gl!.uniform2f(uniforms.uResolution, output.width, output.height); gl!.uniform1f(uniforms.uProgress, progress);
    const radians = (sweepAngle * Math.PI) / 180;
    gl!.uniform2f(uniforms.uDir, Math.cos(radians), Math.sin(radians));
    const dpr = output.width / Math.max(output.clientWidth, 1), glyphCss = Math.max(config.scale, 0.5);
    const spacing = Math.round(Math.min(Math.max(config.spacing, 0), 3));
    gl!.uniform1f(uniforms.uGlyphPx, glyphCss * dpr); gl!.uniform1f(uniforms.uSpacing, spacing);
    gl!.uniform1f(uniforms.uLod, Math.max(0, Math.log2((5 + 2 * spacing) * glyphCss * dpr) - 1));
    gl!.uniform1uiv(uniforms["uGlyphs[0]"], glyphData);
    gl!.uniform1i(uniforms.uGlyphCount, resolveSweepGlyphs(config.glyphs, config.charset, glyphData));
    gl!.uniform1f(uniforms.uBand, Math.min(Math.max(config.band, 0.02), 1)); gl!.uniform1f(uniforms.uSoftness, config.softness);
    gl!.uniform1f(uniforms.uTurbulence, Math.max(config.turbulence, 0)); gl!.uniform1f(uniforms.uTrail, Math.max(config.trail, 0));
    gl!.uniform3f(uniforms.uInk, inkRgb[0], inkRgb[1], inkRgb[2]); gl!.uniform1f(uniforms.uTint, config.tint);
    gl!.uniform1f(uniforms.uGlow, config.glow); gl!.uniform1f(uniforms.uAberration, Math.max(config.aberration, 0) * dpr);
    gl!.uniform1f(uniforms.uFlicker, config.flicker); gl!.uniform1f(uniforms.uDensity, config.density);
    gl!.uniform1f(uniforms.uDisplace, Math.max(config.displace, 0) * dpr); gl!.uniform1f(uniforms.uContrast, Math.max(config.contrast, 0));
    gl!.uniform1f(uniforms.uBrightness, config.brightness); gl!.uniform1f(uniforms.uInvert, config.invert);
    gl!.uniform1f(uniforms.uThreshold, Math.max(config.threshold, 0.001)); gl!.uniform1f(uniforms.uFade, config.fade);
    gl!.uniform1f(uniforms.uAdditive, config.blend === "add" ? 1 : config.blend === "over" ? 0 : backingLum < 0.5 ? 1 : 0);
    gl!.uniform3f(uniforms.uBg, backingRgb[0], backingRgb[1], backingRgb[2]); gl!.uniform1f(uniforms.uBgLum, backingLum);
    gl!.uniform1f(uniforms.uTime, now / 1000); gl!.uniform1f(uniforms.uActive, active); gl!.uniform1f(uniforms.uMaxX, contentMaxX);
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null); gl!.viewport(0, 0, output.width, output.height);
    gl!.clearColor(0, 0, 0, 0); gl!.clear(gl!.COLOR_BUFFER_BIT); gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, running = false, lastFrame = performance.now(), visible = true, reducedMotion = false;
  let pageVisible = typeof document === "undefined" || document.visibilityState !== "hidden";
  const ease = (t: number) => { const c = 1 - Math.min(Math.max(t, 0), 1); return 1 - c * c * c; };
  const easeInverse = (p: number) => 1 - Math.cbrt(1 - Math.min(Math.max(p, 0), 1));

  function frame(now: number) {
    if (destroyed) return;
    if (!visible || !pageVisible) { running = false; return; }
    if (controlled()) {
      progress = Math.min(Math.max(config.progress, 0), 1); fromSlot = 0; toSlot = 1;
      const shown: 0 | 1 = progress >= 0.5 ? 1 : 0;
      if (shown !== currentSlot) { currentSlot = shown; applyStacking(currentSlot, backgroundCss); }
      active = 1; render(now); running = false; return;
    }
    if (sweeping) {
      if (!sweepClockSet) { sweepClockSet = true; sweepStart = now; }
      const linear = reducedMotion ? 1 : Math.min(1, (now - sweepStart) / 1000 / Math.max(config.duration, 0.05));
      progress = ease(linear);
      if (linear >= 1) { progress = 1; sweeping = false; settleFrames = 2; config.onSweepEnd?.(currentSlot); }
    }
    if (fadingOut) {
      const step = reducedMotion ? 1 : (now - lastFrame) / 1000 / FADE_OUT_S;
      active = Math.max(0, active - Math.max(step, 0));
      if (active <= 0.001) { active = 0; fadingOut = false; }
    }
    lastFrame = now; render(now);
    if (!sweeping && !fadingOut) {
      if (settleFrames > 0) { settleFrames -= 1; if (settleFrames === 0) fadingOut = true; }
      else if (active === 0) { running = false; return; }
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!destroyed && !running && visible && pageVisible) { running = true; lastFrame = performance.now(); raf = requestAnimationFrame(frame); } }
  wake = start; applyStacking(currentSlot, backgroundCss); requestCapture(true);

  function sweep(to: 0 | 1, sweepOptions?: { angle?: number }) {
    if (destroyed || controlled()) return;
    const target: 0 | 1 = to === 1 ? 1 : 0;
    if (sweeping ? target === toSlot : target === currentSlot) return;
    if (sweeping) {
      progress = 1 - progress; const pf = fromSlot; fromSlot = toSlot; toSlot = pf;
      sweepAngle = (sweepAngle + 180) % 360;
      sweepStart = performance.now() - easeInverse(progress) * Math.max(config.duration, 0.05) * 1000;
      sweepClockSet = true;
    } else {
      fromSlot = currentSlot; toSlot = target; progress = 0;
      sweepAngle = sweepOptions?.angle ?? config.angle; sweepClockSet = false;
    }
    currentSlot = target; sweeping = true; settleFrames = 0; fadingOut = false; active = 1;
    applyStacking(currentSlot, backgroundCss); requestCapture(true); config.onSweepStart?.(target); start();
  }

  let themeTimer = 0;
  function onThemeShift() {
    syncBacking(); applyStacking(currentSlot, backgroundCss); start();
    window.clearTimeout(themeTimer);
    themeTimer = window.setTimeout(() => { syncBacking(); applyStacking(currentSlot, backgroundCss); requestCapture(); start(); }, 300);
  }
  const themeObserver = new MutationObserver(onThemeShift);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  const schemeQuery = window.matchMedia("(prefers-color-scheme: dark)"); schemeQuery.addEventListener("change", onThemeShift);
  const onPageVisibility = () => { pageVisible = document.visibilityState !== "hidden"; if (pageVisible) start(); };
  document.addEventListener("visibilitychange", onPageVisibility);

  const onPanelScroll = (event: Event) => {
    const state = states.find((s) => s.content === event.currentTarget); if (!state) return;
    if (htmlInCanvas) state.paintable.requestPaint?.();
    else { window.clearTimeout(state.scrollTimer); state.scrollTimer = window.setTimeout(() => captureFallback(state), FALLBACK_CAPTURE_DELAY); }
    start();
  };
  const onFallbackVisualChange = () => requestCapture();
  const fallbackEvts = ["load", "loadeddata", "input", "change", "transitionend", "animationend"];
  const contentObservers = states.map((s) => {
    const o = new MutationObserver(() => queueCapture(s));
    if (!htmlInCanvas) o.observe(s.content, { attributes: true, attributeFilter: ["class", "hidden", "src", "srcset", "style"], characterData: true, childList: true, subtree: true });
    s.content.addEventListener("scroll", onPanelScroll, { passive: true });
    if (!htmlInCanvas) for (const ev of fallbackEvts) s.content.addEventListener(ev, onFallbackVisualChange, true);
    return o;
  });
  if (!htmlInCanvas) document.fonts?.addEventListener("loadingdone", onFallbackVisualChange);

  const observers = bindStandardObservers({
    output, content: states[0].content,
    onResize: () => { if (syncCanvasSize()) requestCapture(); start(); },
    onVisibleChange: (v) => { visible = v; if (v) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = observers.initialReducedMotion;
  start();

  return {
    setOptions(next) {
      const changed = Object.entries(next).some(([k, v]) => typeof v !== "function" && (Array.isArray(v) && Array.isArray(config[k as keyof typeof config]) ? v.length !== (config[k as keyof typeof config] as unknown[]).length || v.some((x, i) => x !== (config[k as keyof typeof config] as unknown[])[i]) : config[k as keyof typeof config] !== v));
      Object.assign(config, next);
      if (!changed) return;
      syncBacking(); start();
    },
    sweep, current: () => currentSlot, capture: () => { requestCapture(true); start(); },
    resize() { syncCanvasSize(); syncBacking(); requestCapture(); start(); },
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); observers.dispose(); themeObserver.disconnect();
      window.clearTimeout(themeTimer); schemeQuery.removeEventListener("change", onThemeShift);
      document.removeEventListener("visibilitychange", onPageVisibility);
      for (const o of contentObservers) o.disconnect();
      if (!htmlInCanvas) {
        for (const s of states) for (const ev of fallbackEvts) s.content.removeEventListener(ev, onFallbackVisualChange, true);
        document.fonts?.removeEventListener("loadingdone", onFallbackVisualChange);
      }
      for (const s of states) {
        s.content.removeEventListener("scroll", onPanelScroll);
        window.clearTimeout(s.captureTimer); window.clearTimeout(s.scrollTimer);
        gl!.deleteTexture(s.texture); if (htmlInCanvas) s.paintable.onpaint = null;
      }
      gl!.deleteProgram(program); gl!.deleteShader(vertexShader); gl!.deleteShader(fragmentShader); gl!.deleteBuffer(quad);
    },
  };
}
