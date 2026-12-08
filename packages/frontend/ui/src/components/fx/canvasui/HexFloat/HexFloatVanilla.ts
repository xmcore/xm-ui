import { initCanvasUiWebGL2 } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, uploadHtmlContentTexture, bindStandardObservers } from "../shared/glCanvasLifecycle";
import { createRemappedDomInteraction } from "../shared/glDomInteraction";
import { DEFAULTS, SIM_RES, FLOW_RES, SIM_DT, VELOCITY_DISSIPATION, PRESSURE_DECAY, PRESSURE_ITERATIONS, supportsHtmlInCanvas, type HexFloatOptions, type HexFloatElements, type HexFloatInstance } from "./HexFloatTypes";
import { VERT, FRAG } from "./HexFloatShaders";
import { createHexFloatSim } from "./HexFloatSim";
export { DEFAULTS, SIM_RES, FLOW_RES, SIM_DT, VELOCITY_DISSIPATION, PRESSURE_DECAY, PRESSURE_ITERATIONS, supportsHtmlInCanvas, type HexFloatOptions, type HexFloatElements, type HexFloatInstance };

export function createHexFloat(elements: HexFloatElements, options: HexFloatOptions = {}): HexFloatInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;
  let contentDirty = false, wake = () => {};
  const base = initCanvasUiWebGL2(source, content, output, VERT, FRAG, { label: "HexFloat", onPaintDirty: () => { contentDirty = true; wake(); } });
  if (!base) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, contentTexture, program, uniforms, vertexShader, fragmentShader, quad } = base;
  const sim = createHexFloatSim(gl);

  let contentMaxX = 1, bg: [number, number, number] = [1, 1, 1];
  const bgProbe = document.createElement("canvas"); bgProbe.width = bgProbe.height = 1;
  const bgCtx = bgProbe.getContext("2d", { willReadFrequently: true });

  function syncBgColor() {
    if (!bgCtx) return;
    let el: Element | null = content;
    while (el) {
      const css = getComputedStyle(el).backgroundColor;
      if (css && css !== "transparent") {
        bgCtx.clearRect(0, 0, 1, 1); bgCtx.fillStyle = css; bgCtx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = bgCtx.getImageData(0, 0, 1, 1).data;
        if (a > 0) { bg = [r / 255, g / 255, b / 255]; return; }
      }
      el = el.parentElement;
    }
    bg = [1, 1, 1];
  }
  function syncCanvasSize() {
    contentMaxX = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).contentMaxX;
  }
  syncBgColor(); syncCanvasSize();

  let time = 0, pointerOn = false, pointerClientX = 0, pointerClientY = 0;
  let prevFlowX = 0, prevFlowY = 0, hasPrevFlow = false, simActiveUntil = 0;

  function gapColor(): [number, number, number] {
    if (config.gapColor !== "auto") return config.gapColor;
    const lum = 0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2];
    const k = lum > 0.5 ? 0.55 : 0.35;
    return [bg[0] * k, bg[1] * k, bg[2] * k];
  }

  function bindMainPass() {
    const dpr = output.width / Math.max(output.clientWidth, 1), seam = gapColor();
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, contentTexture); gl.uniform1i(uniforms.uContent, 0);
    gl.uniform2f(uniforms.uRes, output.width, output.height);
    gl.uniform1f(uniforms.uSize, Math.max(config.size, 8) * dpr);
    gl.uniform1f(uniforms.uGap, Math.max(config.gap, 0) * dpr);
    gl.uniform1f(uniforms.uBevel, Math.max(config.bevel, 0) * dpr);
    gl.uniform1f(uniforms.uTilt, (Math.min(Math.max(config.tilt, -30), 30) * Math.PI) / 180);
    gl.uniform1f(uniforms.uDist, 2.6 - Math.min(Math.max(config.perspective, 0), 1) * 2.2);
    gl.uniform1f(uniforms.uFloat, Math.max(config.float, 0)); gl.uniform1f(uniforms.uShine, Math.max(config.shine, 0));
    gl.uniform1f(uniforms.uLift, Math.max(config.lift, 0)); gl.uniform1f(uniforms.uIrid, Math.max(config.iridescence, 0));
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, sim.flowTexture); gl.uniform1i(uniforms.uFlow, 1);
    gl.uniform2f(uniforms.uScroll, content.scrollLeft * dpr, content.scrollTop * dpr);
    gl.uniform1f(uniforms.uTime, time); gl.uniform1f(uniforms.uHasContent, htmlInCanvas ? 1 : 0);
    gl.uniform1f(uniforms.uMaxX, contentMaxX);
    gl.uniform3f(uniforms.uBg, bg[0], bg[1], bg[2]); gl.uniform3f(uniforms.uGapColor, seam[0], seam[1], seam[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function contentPoint(clientX: number, clientY: number): { x: number; y: number } | null {
    const rect = output.getBoundingClientRect(), dpr = output.width / Math.max(output.clientWidth, 1);
    const w = output.width, hPx = output.height;
    if (w < 1 || hPx < 1) return null;
    const ndcX = (((clientX - rect.left) * dpr / w) * 2 - 1) * (w / hPx);
    const ndcY = ((clientY - rect.top) * dpr / hPx) * 2 - 1;
    const tilt = (Math.min(Math.max(config.tilt, -30), 30) * Math.PI) / 180;
    const sa = Math.sin(tilt), ca = Math.cos(tilt), cell = Math.max(config.size, 8) * dpr, h = hPx / cell;
    const d = h * (2.6 - Math.min(Math.max(config.perspective, 0), 1) * 2.2);
    const focal = (d + Math.sqrt(d * d + h * h * sa * sa)) / (h * ca);
    const dy = 0.5 * h - sa * d - (ca * d * (ca - focal * sa)) / (sa + focal * ca);
    const scrollX = content.scrollLeft * dpr, scrollY = content.scrollTop * dpr;
    const roX = scrollX / cell + (0.5 * w) / cell, roY = scrollY / cell + 0.5 * h + dy + sa * d, roZ = -ca * d;
    const rdX = ndcX, rdY = ndcY * ca - focal * sa, rdZ = ndcY * sa + focal * ca;
    if (rdZ < 1e-6) return null;
    const t = -roZ / rdZ;
    return { x: ((roX + rdX * t) * cell - scrollX) / dpr, y: ((roY + rdY * t) * cell - scrollY) / dpr };
  }

  let raf = 0, lastTime = performance.now(), destroyed = false, running = false, visible = true, reducedMotion = false;
  const animating = () => !reducedMotion && (config.float > 0 || config.grain > 0.001 || pointerOn || performance.now() < simActiveUntil);

  function frame(now: number) {
    if (destroyed) return;
    if (!visible) { running = false; return; }
    const delta = Math.min(Math.max((now - lastTime) / 1000, 0), 1 / 30); lastTime = now;
    if (!reducedMotion) {
      time += delta * Math.max(config.speed, 0);
      if (pointerOn) {
        const p = contentPoint(pointerClientX, pointerClientY);
        if (p) {
          const w = Math.max(output.clientWidth, 1), h = Math.max(output.clientHeight, 1);
          const fx = p.x / w, fy = p.y / h;
          const dx = hasPrevFlow ? (fx - prevFlowX) * w : 0, dy = hasPrevFlow ? (fy - prevFlowY) * h : 0;
          const push = 1.6 * Math.max(config.flow, 0);
          sim.applySplat(fx, fy, dx * push, dy * push, 10 * delta, config.radius, output.clientWidth, output.clientHeight);
          prevFlowX = fx; prevFlowY = fy; hasPrevFlow = true; simActiveUntil = now + 4000;
        }
      }
      if (now < simActiveUntil || pointerOn) sim.stepSim(delta, config.swirl, config.trail);
    }
    if (contentDirty && uploadHtmlContentTexture(gl, contentTexture, source, sourceCtx, htmlInCanvas)) contentDirty = false;
    const bloomOn = config.bloom > 0.001, usePost = bloomOn || config.grain > 0.001;
    if (!usePost) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, output.width, output.height); bindMainPass(); }
    else sim.renderPost(output.width, output.height, config.bloom, config.grain, time, bindMainPass);
    if (!animating() && !contentDirty) { running = false; return; }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!destroyed && !running && visible) { running = true; lastTime = performance.now(); raf = requestAnimationFrame(frame); } }
  wake = start;

  const domInt = createRemappedDomInteraction(content, htmlInCanvas, (cx, cy) => {
    const p = contentPoint(cx, cy);
    if (!p) return null;
    const r = content.getBoundingClientRect();
    return { x: r.left + p.x, y: r.top + p.y };
  });

  const onPointerMove = (e: PointerEvent) => { pointerClientX = e.clientX; pointerClientY = e.clientY; pointerOn = true; simActiveUntil = performance.now() + 4000; domInt.updateHover(e.clientX, e.clientY); start(); };
  const onPointerLeave = () => { pointerOn = false; hasPrevFlow = false; domInt.clearHover(); start(); };
  const onScroll = () => { if (pointerOn) domInt.updateHover(pointerClientX, pointerClientY); start(); };
  content.addEventListener("pointermove", onPointerMove, { passive: true });
  content.addEventListener("pointerleave", onPointerLeave, { passive: true });
  content.addEventListener("scroll", onScroll, { passive: true });

  const mutation = new MutationObserver(() => { syncBgColor(); start(); });
  mutation.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  const observers = bindStandardObservers({
    output, content,
    onResize: () => { syncCanvasSize(); start(); },
    onVisibleChange: (v) => { visible = v; if (v) start(); },
    onMotionChange: (r) => { reducedMotion = r; if (r) { pointerOn = false; hasPrevFlow = false; simActiveUntil = 0; } start(); },
  });
  reducedMotion = observers.initialReducedMotion;
  start();

  return {
    setOptions(next) {
      if (!Object.entries(next).some(([k, v]) => config[k as keyof HexFloatOptions] !== v)) return;
      Object.assign(config, next); start();
    },
    resize() { syncCanvasSize(); start(); },
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); domInt.dispose(); observers.dispose(); mutation.disconnect();
      content.removeEventListener("pointermove", onPointerMove); content.removeEventListener("pointerleave", onPointerLeave);
      content.removeEventListener("scroll", onScroll);
      gl.deleteTexture(contentTexture); sim.dispose();
      gl.deleteProgram(program); gl.deleteShader(vertexShader); gl.deleteShader(fragmentShader); gl.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
