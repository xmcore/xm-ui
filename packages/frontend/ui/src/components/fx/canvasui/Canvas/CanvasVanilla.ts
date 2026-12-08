import { createRectCache } from "../rect-cache";
import { initCanvasUiBase, linkGlProgram, supportsHtmlInCanvas } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, uploadHtmlContentTexture, bindStandardObservers } from "../shared/glCanvasLifecycle";
import { createGlTarget, disposeGlTarget, type GlRenderTarget as Target } from "../shared/glTargets";
import { DEFAULTS, VERT, FRAG_PAINT, FRAG, type CanvasOptions, type CanvasElements, type CanvasInstance } from "./CanvasShaders";
import { paintCanvasTextMask, drawCanvasComposite, drawPaintStepPass } from "./CanvasRender";
export * from "./CanvasShaders";
export { supportsHtmlInCanvas };
export function createCanvas(
  elements: CanvasElements,
  options: CanvasOptions = {},
): CanvasInstance | null {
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
  const { program, uniforms, vertexShader, fragmentShader } = linkGlProgram(gl, VERT, FRAG, "Canvas");
  const { program: paintProgram, uniforms: paintUniforms, vertexShader: paintVert, fragmentShader: paintShader } = linkGlProgram(gl, VERT, FRAG_PAINT, "CanvasPaint");
  const halfFloat = Boolean(gl.getExtension("EXT_color_buffer_float"));
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const textMaskTexture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, textMaskTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    1,
    1,
    0,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    new Uint8Array([0, 0, 0, 0]),
  );
  const MASK_SCALE = 0.25, PAINT_SCALE = 0.5, PAINT_MAX = 1024;
  function createTarget(width: number, height: number): Target {
    return createGlTarget(gl!, width, height, { internalFormat: halfFloat ? gl!.RGBA16F : gl!.RGBA, type: halfFloat ? gl!.HALF_FLOAT : gl!.UNSIGNED_BYTE });
  }
  function releaseTarget(target: Target | null) { disposeGlTarget(gl!, target); }
  let paintRead: Target | null = null;
  let paintWrite: Target | null = null;
  let paintWidth = 0;
  let paintHeight = 0;
  function syncPaintTargets() {
    const scale = Math.min(
      1,
      PAINT_MAX / Math.max(output.clientWidth, output.clientHeight, 1),
    );
    const width = Math.max(
      1,
      Math.round(output.clientWidth * PAINT_SCALE * scale),
    );
    const height = Math.max(
      1,
      Math.round(output.clientHeight * PAINT_SCALE * scale),
    );
    if (width === paintWidth && height === paintHeight) return;
    releaseTarget(paintRead);
    releaseTarget(paintWrite);
    paintWidth = width;
    paintHeight = height;
    paintRead = createTarget(width, height);
    paintWrite = createTarget(width, height);
  }
  const maskCanvas = document.createElement("canvas");
  const maskCtx = maskCanvas.getContext("2d");
  let maskDirty = false;
  let maskTimer = 0;
  let maskStamp = 0;
  function buildTextMask() {
    if (paintCanvasTextMask(maskCanvas, maskCtx, content, output, MASK_SCALE)) maskDirty = true;
  }
  function scheduleTextMask() {
    if (maskTimer) return;
    const wait = Math.max(0, 120 - (performance.now() - maskStamp));
    maskTimer = window.setTimeout(() => {
      maskTimer = 0;
      maskStamp = performance.now();
      buildTextMask();
      start();
    }, wait);
  }
  let contentMaxX = 1;
  function syncCanvasSize() {
    contentMaxX = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).contentMaxX;
    syncPaintTargets(); buildTextMask();
  }
  syncCanvasSize();
  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, target: 0 };
  let prevPaintX = 0.5;
  let prevPaintY = 0.5;
  let lastPaintScrollX = 0;
  let lastPaintScrollY = 0;
  let paintSeeded = false;
  let activeUntil = 0;
  let introStart = -1;
  let contentReady = false;
  let introDone = false;
  function introProgress(now: number): number {
    if (!contentReady) {
      introDone = !htmlInCanvas;
      return 0;
    }
    if (config.intro <= 0 || reducedMotion) {
      introDone = true;
      return 1;
    }
    const p = Math.min((now - introStart) / (config.intro * 1000), 1);
    if (p >= 1) introDone = true;
    return p * p * (3 - 2 * p);
  }
  function uploadContent() {
    if (!contentDirty) return;
    if (uploadHtmlContentTexture(gl!, contentTexture, source, sourceCtx, htmlInCanvas)) contentDirty = false;
  }
  function uploadMask() {
    if (!maskDirty) return;
    maskDirty = false;
    gl!.bindTexture(gl!.TEXTURE_2D, textMaskTexture);
    gl!.texImage2D(
      gl!.TEXTURE_2D,
      0,
      gl!.RGBA,
      gl!.RGBA,
      gl!.UNSIGNED_BYTE,
      maskCanvas,
    );
  }
  function stepPaint(delta: number, now: number) {
    if (!paintRead || !paintWrite) return;
    const cssW = Math.max(output.clientWidth, 1), cssH = Math.max(output.clientHeight, 1);
    const scrollX = content.scrollLeft, scrollY = content.scrollTop;
    if (!paintSeeded) { lastPaintScrollX = scrollX; lastPaintScrollY = scrollY; prevPaintX = pointer.x; prevPaintY = pointer.y; paintSeeded = true; }
    const dry = Math.max(config.dry, 0.05), travel = Math.hypot(pointer.x - prevPaintX, pointer.y - prevPaintY);
    const stroke = Math.min(travel / Math.max(config.radius * 0.6, 1e-4), 1.5);
    const deposit = pointer.active > 0.02 && config.relief > 0.001 && !reducedMotion ? Math.min(stroke * 0.32, 0.45) : 0;
    if (deposit > 1e-4) activeUntil = now + dry * 1000 + 400;
    drawPaintStepPass(gl!, paintProgram, paintUniforms, paintRead.texture, paintWrite.fbo, paintWidth, paintHeight, cssW, cssH, (scrollX - lastPaintScrollX) / cssW, -(scrollY - lastPaintScrollY) / cssH, pointer.x, pointer.y, prevPaintX, prevPaintY, deposit, dry, delta, config);
    const tmp = paintRead; paintRead = paintWrite; paintWrite = tmp;
    lastPaintScrollX = scrollX; lastPaintScrollY = scrollY; prevPaintX = pointer.x; prevPaintY = pointer.y;
  }
  function render(now: number) {
    uploadContent(); uploadMask();
    drawCanvasComposite(gl!, program, uniforms, contentTexture, paintRead!.texture, textMaskTexture, output, content, config, introProgress(now), paintWidth, paintHeight, contentMaxX, htmlInCanvas);
  }
  let raf = 0;
  let lastTime = performance.now();
  let destroyed = false;
  let running = false;
  let visible = true;
  let reducedMotion = false;
  function frame(now: number) {
    if (destroyed) return;
    if (!visible) {
      running = false;
      return;
    }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    const ease = reducedMotion
      ? 1
      : 1 - Math.exp(-delta * Math.max(config.followSpeed, 0.5));
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    pointer.active += (pointer.target - pointer.active) * ease;
    stepPaint(delta, now);
    render(now);
    const drying = now < activeUntil;
    const settled =
      Math.abs(pointer.tx - pointer.x) < 5e-4 &&
      Math.abs(pointer.ty - pointer.y) < 5e-4 &&
      Math.abs(pointer.target - pointer.active) < 1e-3 &&
      introDone &&
      !drying;
    if (settled && !contentDirty) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
      pointer.active = pointer.target;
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
  const lifecycle = bindStandardObservers({
    output, content,
    onResize: () => { syncCanvasSize(); start(); },
    onVisibleChange: (v) => { visible = v; if (visible) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = lifecycle.initialReducedMotion;
  const listenTarget = output.parentElement ?? output;
  const rectCache = createRectCache(output);
  function onPointerMove(event: PointerEvent) {
    const rect = rectCache.current;
    pointer.tx = (event.clientX - rect.left) / Math.max(rect.width, 1);
    pointer.ty = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
    pointer.target = 1;
    start();
  }
  function onPointerLeave() {
    pointer.target = 0;
    start();
  }
  function onScroll() {
    scheduleTextMask();
    start();
  }
  listenTarget.addEventListener("pointermove", onPointerMove, { passive: true });
  listenTarget.addEventListener("pointerleave", onPointerLeave, { passive: true });
  content.addEventListener("scroll", onScroll, {
    capture: true,
    passive: true,
  });
  scheduleTextMask();
  return {
    setOptions(next) {
      let changed = false;
      for (const [key, value] of Object.entries(next)) {
        const prev = config[key as keyof typeof config];
        if (Array.isArray(value) && Array.isArray(prev)) {
          if (
            value.length !== prev.length ||
            value.some((item, i) => item !== prev[i])
          ) {
            changed = true;
            break;
          }
        } else if (prev !== value) {
          changed = true;
          break;
        }
      }
      Object.assign(config, next);
      if (!changed) return;
      scheduleTextMask();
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
      window.clearTimeout(maskTimer);
      lifecycle.dispose();
      listenTarget.removeEventListener("pointermove", onPointerMove);
      listenTarget.removeEventListener("pointerleave", onPointerLeave);
      content.removeEventListener("scroll", onScroll, {
        capture: true,
      });
      gl!.deleteTexture(contentTexture);
      gl!.deleteTexture(textMaskTexture);
      releaseTarget(paintRead);
      releaseTarget(paintWrite);
      paintRead = null;
      paintWrite = null;
      gl!.deleteProgram(program);
      gl!.deleteProgram(paintProgram);
      gl!.deleteShader(vertexShader);
      gl!.deleteShader(fragmentShader);
      gl!.deleteShader(paintVert); gl!.deleteShader(paintShader);
      gl!.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
