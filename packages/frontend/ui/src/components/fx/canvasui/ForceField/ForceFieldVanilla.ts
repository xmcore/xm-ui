import { createRectCache } from "../rect-cache";
import { initCanvasUiBase, createFullscreenQuad } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, bindStandardObservers } from "../shared/glCanvasLifecycle";
import { DEFAULTS, MAX_HITS, type ForceFieldOptions, type ForceFieldElements, type ForceFieldInstance } from "./ForceFieldTypes";
import { createForceFieldPipeline } from "./ForceFieldPipeline";
export * from "./ForceFieldTypes";

function readPageLum(content: Element): number {
  try {
    const probe = document.createElement("canvas");
    probe.width = probe.height = 1;
    const pctx = probe.getContext("2d", { willReadFrequently: true });
    if (!pctx) return 0;
    let el: Element | null = content;
    while (el instanceof Element) {
      const bgColor = getComputedStyle(el).backgroundColor;
      if (bgColor && bgColor !== "transparent") {
        pctx.clearRect(0, 0, 1, 1); pctx.fillStyle = bgColor; pctx.fillRect(0, 0, 1, 1);
        const d = pctx.getImageData(0, 0, 1, 1).data;
        if (d[3] > 128) return (0.2126 * d[0] + 0.7152 * d[1] + 0.0722 * d[2]) / 255;
      }
      el = el.parentElement;
    }
  } catch {}
  return 0;
}

export function createForceField(elements: ForceFieldElements, options: ForceFieldOptions = {}): ForceFieldInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;
  let contentDirty = false, pageLum = 0, wake = () => {};
  const base = initCanvasUiBase(source, content, output, { onPaintDirty: () => { contentDirty = true; wake(); } });
  if (!base) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, contentTexture } = base;
  const quad = createFullscreenQuad(gl);
  const hdr = Boolean(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));

  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

  const pipeline = createForceFieldPipeline(gl, hdr);
  const hitPos = new Float32Array(MAX_HITS * 2);
  const hitTime = new Float32Array(MAX_HITS).fill(-999);
  let hitIndex = 0, mouseX = -9999, mouseY = -9999, dpr = 1;

  function syncCanvasSize() {
    dpr = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).dpr;
    pipeline.resize(output.width, output.height);
  }
  syncCanvasSize();

  function uploadContent() {
    if (!htmlInCanvas || !contentDirty) return;
    contentDirty = false;
    pageLum = readPageLum(content);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    sourceCtx!.clearRect(0, 0, source.width, source.height);
  }

  let raf = 0, time = 0, lastTime = performance.now(), lastDraw = 0, lastInput = 0;
  let destroyed = false, running = false, visible = true, reducedMotion = false;

  function frame(now: number) {
    if (destroyed) return;
    if (!visible) { running = false; return; }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    if (!reducedMotion) time += delta;
    let ripplesLive = false;
    for (let i = 0; i < MAX_HITS; i++) {
      if (hitTime[i] > -900 && time - hitTime[i] < config.rippleDuration + 0.3) { ripplesLive = true; break; }
    }
    const active = ripplesLive || now - lastInput < 500 || reducedMotion || contentDirty;
    if (active || now - lastDraw >= 31) {
      uploadContent();
      pipeline.render({
        width: output.width, height: output.height, dpr, time, pageLum,
        mouseX, mouseY, scrollTop: content.scrollTop, htmlInCanvas,
        contentTexture, hitPos, hitTime, config,
      });
      lastDraw = now;
    }
    if (reducedMotion && !contentDirty) { running = false; return; }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!destroyed && !running && visible) { running = true; lastTime = performance.now(); raf = requestAnimationFrame(frame); } }
  wake = start;

  const rectCache = createRectCache(output);
  function spawnHit(x: number, y: number) {
    if (reducedMotion) return;
    const i = hitIndex % MAX_HITS; hitIndex += 1;
    hitPos[i * 2] = x; hitPos[i * 2 + 1] = y; hitTime[i] = time;
    lastInput = performance.now();
    config.onHit?.(x, y);
    start();
  }
  function onPointerDown(event: PointerEvent) {
    const r = output.getBoundingClientRect();
    const nx = (event.clientX - r.left) / Math.max(r.width, 1), ny = 1 - (event.clientY - r.top) / Math.max(r.height, 1);
    if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) spawnHit(nx, ny);
  }
  function onPointerMove(event: PointerEvent) {
    const r = rectCache.current;
    mouseX = event.clientX - r.left; mouseY = event.clientY - r.top;
    lastInput = performance.now(); start();
  }
  function onPointerLeave() { mouseX = -9999; mouseY = -9999; }
  function onScroll() { lastInput = performance.now(); start(); }
  content.addEventListener("pointerdown", onPointerDown);
  content.addEventListener("pointermove", onPointerMove, { passive: true });
  content.addEventListener("pointerleave", onPointerLeave);
  content.addEventListener("scroll", onScroll, { passive: true });

  const observers = bindStandardObservers({
    output, content,
    onResize: () => { syncCanvasSize(); start(); },
    onVisibleChange: (v) => { visible = v; if (v) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = observers.initialReducedMotion;
  start();

  return {
    setOptions(next) {
      const changed = Object.entries(next).some(([k, v]) => {
        if (typeof v === "function") return false;
        const prev = config[k as keyof typeof config];
        return Array.isArray(v) && Array.isArray(prev)
          ? v.length !== prev.length || v.some((item, i) => item !== prev[i])
          : prev !== v;
      });
      Object.assign(config, next);
      if (!changed) return;
      syncCanvasSize(); start();
    },
    impact(x, y) { spawnHit(x, y); },
    resize() { syncCanvasSize(); start(); },
    destroy() {
      destroyed = true; rectCache.destroy(); cancelAnimationFrame(raf); observers.dispose();
      content.removeEventListener("scroll", onScroll);
      content.removeEventListener("pointerdown", onPointerDown);
      content.removeEventListener("pointermove", onPointerMove);
      content.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteTexture(contentTexture);
      pipeline.dispose();
      gl.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
