import { createRectCache } from "../rect-cache";
import { initCanvasUiWebGL2 } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, uploadHtmlContentTexture, bindStandardObservers } from "../shared/glCanvasLifecycle";
import { createRemappedDomInteraction } from "../shared/glDomInteraction";
import { DEFAULTS, type BendOptions, type BendElements, type BendInstance } from "./BendTypes";
import { VERT, FRAG } from "./BendShaders";
import { mapBendPoint, clientToBendLocal, bendLocalToClient } from "./BendMapping";
export * from "./BendTypes";

export function createBend(elements: BendElements, options: BendOptions = {}): BendInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;
  let contentDirty = false;
  let wake = () => {};
  const base = initCanvasUiWebGL2(source, content, output, VERT, FRAG, { label: "Bend", mipmap: true, onPaintDirty: () => { contentDirty = true; wake(); } });
  if (!base) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, contentTexture, program, uniforms, vertexShader, fragmentShader, quad } = base;

  let contentMaxX = 1;
  let bg: [number, number, number] = [0, 0, 0];
  const bgProbe = document.createElement("canvas");
  bgProbe.width = bgProbe.height = 1;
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
    bg = [0, 0, 0];
  }

  function syncCanvasSize() {
    contentMaxX = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).contentMaxX;
  }

  let topTarget = 0, bottomTarget = 0, topCurrent = 0, bottomCurrent = 0, over = 0, phiCurrent = 0;
  let tiltXTarget = 0, tiltYTarget = 0, tiltXCurrent = 0, tiltYCurrent = 0;

  function syncScroll() {
    const max = content.scrollHeight - content.clientHeight;
    const t = content.scrollTop;
    const e = Math.max(config.ease, 1);
    const ramp = (v: number) => { const x = Math.min(Math.max(v / e, 0), 1); return x * x * (3 - 2 * x); };
    topTarget = max > 1 && config.top ? ramp(t) : 0;
    bottomTarget = max > 1 && config.bottom ? ramp(max - t) : 0;
  }

  syncCanvasSize(); syncScroll(); syncBgColor();

  function render() {
    if (contentDirty && uploadHtmlContentTexture(gl, contentTexture, source, sourceCtx, htmlInCanvas, true)) {
      contentDirty = false;
      syncBgColor();
    }
    const h = Math.max(output.clientHeight, 1), w = Math.max(output.clientWidth, 1);
    const zoneFrac = Math.min(Math.max(config.zone, 8) / h, 0.49);
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(uniforms.uContent, 0);
    gl.uniform1f(uniforms.uZone, zoneFrac);
    gl.uniform1f(uniforms.uAngle, Math.min(Math.max(config.angle, 1), 160) * (Math.PI / 180));
    gl.uniform1f(uniforms.uPersp, Math.max(config.perspective, 50) / h);
    gl.uniform1f(uniforms.uDir, config.direction === "in" ? -1 : 1);
    gl.uniform1f(uniforms.uTopAmt, topCurrent); gl.uniform1f(uniforms.uBotAmt, bottomCurrent);
    gl.uniform1f(uniforms.uMaxX, contentMaxX);
    gl.uniform1f(uniforms.uPxY, 1.5 / h); gl.uniform1f(uniforms.uPxX, 1.5 / w);
    gl.uniform1f(uniforms.uCover, htmlInCanvas ? 1 : 0);
    gl.uniform3f(uniforms.uBg, bg[0], bg[1], bg[2]);
    gl.uniform1f(uniforms.uTiltX, tiltXCurrent); gl.uniform1f(uniforms.uTiltY, tiltYCurrent);
    gl.uniform1f(uniforms.uPhi, phiCurrent);
    gl.uniform1f(uniforms.uRound, Math.min(Math.max(config.rounding, 0) / h, zoneFrac));
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, lastTime = performance.now(), destroyed = false, running = false, visible = true, reducedMotion = false;
  function frame(now: number) {
    if (destroyed) return;
    if (!visible) { running = false; return; }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30); lastTime = now;
    const tau = config.smoothing;
    const k = reducedMotion || tau <= 0 ? 1 : 1 - Math.exp(-delta / Math.max(tau, 1e-4));
    topCurrent += (topTarget - topCurrent) * k; bottomCurrent += (bottomTarget - bottomCurrent) * k;
    if (Math.abs(topTarget - topCurrent) < 0.001) topCurrent = topTarget;
    if (Math.abs(bottomTarget - bottomCurrent) < 0.001) bottomCurrent = bottomTarget;
    over *= Math.exp(-delta / 0.22);
    if (Math.abs(over) < 0.5) over = 0;
    const phiTarget = reducedMotion || config.tumble <= 0 ? 0 : Math.tanh(over / 500) * 0.4 * Math.min(config.tumble, 1);
    phiCurrent += (phiTarget - phiCurrent) * Math.min(delta / 0.09, 1);
    if (phiTarget === 0 && Math.abs(phiCurrent) < 1e-4) phiCurrent = 0;
    if (reducedMotion || config.tilt <= 0) { tiltXTarget = 0; tiltYTarget = 0; }
    const kT = Math.min(delta / 0.15, 1);
    tiltXCurrent += (tiltXTarget - tiltXCurrent) * kT; tiltYCurrent += (tiltYTarget - tiltYCurrent) * kT;
    if (Math.abs(tiltXTarget - tiltXCurrent) < 1e-4) tiltXCurrent = tiltXTarget;
    if (Math.abs(tiltYTarget - tiltYCurrent) < 1e-4) tiltYCurrent = tiltYTarget;
    render();
    if (!contentDirty && topCurrent === topTarget && bottomCurrent === bottomTarget && over === 0 && phiCurrent === 0 && tiltXCurrent === tiltXTarget && tiltYCurrent === tiltYTarget) {
      running = false; return;
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!destroyed && !running && visible) { running = true; lastTime = performance.now(); raf = requestAnimationFrame(frame); } }
  wake = start;

  const domInt = createRemappedDomInteraction(content, htmlInCanvas, (cx, cy) => {
    const local = clientToBendLocal(cx, cy, output, config.interactionRotation);
    const mapped = mapBendPoint(local.x, local.y, { output, config, topCurrent, bottomCurrent, phiCurrent, tiltXCurrent, tiltYCurrent, contentMaxX });
    return mapped ? bendLocalToClient(mapped.x, mapped.y, local.rect, output, config.interactionRotation) : null;
  });

  let hoverClientX = 0, hoverClientY = 0, hoverOn = false;
  const rectCache = createRectCache(output);
  function onScroll() { syncScroll(); if (htmlInCanvas) paintable.requestPaint!(); if (hoverOn) domInt.updateHover(hoverClientX, hoverClientY); start(); }
  function onWheel(event: WheelEvent) {
    if (config.tumble <= 0 || reducedMotion) return;
    const max = content.scrollHeight - content.clientHeight;
    if (max <= 1) return;
    const st = content.scrollTop;
    if (event.deltaY > 0 && st >= max - 1) over = Math.min(over + event.deltaY, 900);
    else if (event.deltaY < 0 && st <= 1) over = Math.max(over + event.deltaY, -900);
    else return;
    start();
  }
  function onPointerMove(event: PointerEvent) {
    if (!event.isPrimary) return;
    hoverClientX = event.clientX; hoverClientY = event.clientY; hoverOn = true;
    domInt.updateHover(event.clientX, event.clientY);
    if (config.tilt > 0 && !reducedMotion) {
      const rect = rectCache.current;
      if (rect.width > 0 && rect.height > 0) {
        const amp = Math.min(config.tilt, 1) * 0.14;
        tiltXTarget = -((event.clientX - rect.left) / rect.width - 0.5) * amp;
        tiltYTarget = -(0.5 - (event.clientY - rect.top) / rect.height) * amp;
        start();
      }
    }
  }
  function onPointerLeave() { hoverOn = false; domInt.clearHover(); tiltXTarget = 0; tiltYTarget = 0; start(); }
  content.addEventListener("scroll", onScroll, { passive: true });
  content.addEventListener("wheel", onWheel, { passive: true });
  content.addEventListener("pointermove", onPointerMove, { passive: true });
  content.addEventListener("pointerleave", onPointerLeave);

  const observers = bindStandardObservers({
    output, content,
    onResize: () => { syncCanvasSize(); syncScroll(); start(); },
    onVisibleChange: (v) => { visible = v; if (v) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = observers.initialReducedMotion;
  start();

  return {
    setOptions(next) {
      if (!Object.entries(next).some(([k, v]) => config[k as keyof BendOptions] !== v)) return;
      Object.assign(config, next); syncScroll(); start();
    },
    resize() { syncCanvasSize(); syncScroll(); start(); },
    destroy() {
      destroyed = true; rectCache.destroy(); cancelAnimationFrame(raf);
      domInt.dispose(); observers.dispose();
      content.removeEventListener("scroll", onScroll); content.removeEventListener("wheel", onWheel);
      content.removeEventListener("pointermove", onPointerMove); content.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteTexture(contentTexture); gl.deleteProgram(program); gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader); gl.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
