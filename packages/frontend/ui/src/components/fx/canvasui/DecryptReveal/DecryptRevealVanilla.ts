import { createRectCache } from "../rect-cache";
import { initCanvasUiBase, createFullscreenQuad, linkGlProgram } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, uploadHtmlContentTexture, bindStandardObservers } from "../shared/glCanvasLifecycle";
import {
  ATLAS_CELL, ATLAS_PAD, parseCssColor, buildAsciiGlyphList,
  computeAsciiGlyphShapes, clampGlyphAspect,
} from "../shared/glAsciiAtlas";
import {
  DEFAULTS, type DecryptRevealOptions, type DecryptRevealElements, type DecryptRevealInstance,
} from "./DecryptRevealTypes";
import { VERT, CELL_FRAG, MAIN_FRAG } from "./DecryptRevealShaders";
export * from "./DecryptRevealTypes";

export function createDecryptReveal(
  elements: DecryptRevealElements,
  options: DecryptRevealOptions = {},
): DecryptRevealInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;
  let contentDirty = false, cellsDirty = true, wake = () => {};
  const base = initCanvasUiBase(source, content, output, { onPaintDirty: () => { contentDirty = true; wake(); } });
  if (!base) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, contentTexture } = base;
  const quad = createFullscreenQuad(gl);

  const cellPass = linkGlProgram(gl, VERT, CELL_FRAG, "DecryptRevealCell");
  const mainPass = linkGlProgram(gl, VERT, MAIN_FRAG, "DecryptRevealMain");

  function makeTexture(filter: number) {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));

  const cellTexture = makeTexture(gl.NEAREST);
  const cellFbo = gl.createFramebuffer()!;
  let cellCols = 0, cellRows = 0;
  const shapeTexture = makeTexture(gl.NEAREST);
  const atlasTexture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  let glyphCount = 0, atlasCols = 1, atlasRows = 1;
  let atlasPad: [number, number] = [0, 0], atlasInner: [number, number] = [1, 1];
  let builtCharset = "", builtAspect = 0, contentMaxX = 1;

  function rebuildAtlas() {
    const aspect = clampGlyphAspect(config.aspect, DEFAULTS.aspect);
    if (builtCharset === config.charset && builtAspect === aspect) return;
    const glyphs = buildAsciiGlyphList(config.charset);
    const cellH = ATLAS_CELL, cellW = Math.max(Math.round(cellH * aspect), 8);
    const padW = cellW + ATLAS_PAD * 2, padH = cellH + ATLAS_PAD * 2;
    const cols = Math.ceil(Math.sqrt(glyphs.length)), rows = Math.ceil(glyphs.length / cols);
    const surface = document.createElement("canvas");
    surface.width = cols * padW; surface.height = rows * padH;
    const ctx = surface.getContext("2d");
    if (!ctx) return;
    builtCharset = config.charset; builtAspect = aspect;
    ctx.clearRect(0, 0, surface.width, surface.height);
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const fontPx = Math.floor(Math.min(cellH * 0.92, cellW / 0.58));
    ctx.font = `600 ${fontPx}px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`;
    for (let g = 0; g < glyphs.length; g++) {
      ctx.fillText(glyphs[g], (g % cols) * padW + padW / 2, Math.floor(g / cols) * padH + padH / 2);
    }
    const vectors = computeAsciiGlyphShapes(ctx.getImageData(0, 0, surface.width, surface.height), cols, cellW, cellH, glyphs.length);
    gl.bindTexture(gl.TEXTURE_2D, atlasTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, surface);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindTexture(gl.TEXTURE_2D, shapeTexture);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 6, glyphs.length, 0, gl.RED, gl.FLOAT, vectors);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
    glyphCount = glyphs.length; atlasCols = cols; atlasRows = rows;
    atlasPad = [ATLAS_PAD / padW, ATLAS_PAD / padH]; atlasInner = [cellW / padW, cellH / padH];
    cellsDirty = true;
  }

  function cellSizePx(dpr: number): [number, number] {
    const h = Math.min(Math.max(config.cell, 4), 40) * dpr;
    return [h * clampGlyphAspect(config.aspect, DEFAULTS.aspect), h];
  }

  function syncCanvasSize() {
    contentMaxX = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).contentMaxX;
    cellsDirty = true;
  }

  function syncCellGrid() {
    const dpr = output.width / Math.max(output.clientWidth, 1);
    const [cw, ch] = cellSizePx(dpr);
    const cols = Math.max(Math.ceil(output.width / cw), 1);
    const rows = Math.max(Math.ceil(output.height / ch), 1);
    if (cols === cellCols && rows === cellRows) return;
    cellCols = cols; cellRows = rows;
    gl.bindTexture(gl.TEXTURE_2D, cellTexture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cellFbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cellTexture, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    cellsDirty = true;
  }

  const pointer = { x: -1e5, y: -1e5, tx: -1e5, ty: -1e5, active: 0, target: 0 };
  let time = 0, bgKey = "", bg: [number, number, number] = [0, 0, 0], colorKey = "", fg: [number, number, number] = [0.29, 0.87, 0.5];
  let reducedMotion = false;
  rebuildAtlas(); syncCanvasSize();

  function renderCells() {
    if (!cellsDirty) return;
    cellsDirty = false;
    const dpr = output.width / Math.max(output.clientWidth, 1);
    const [cw, ch] = cellSizePx(dpr);
    const u = cellPass.uniforms;
    gl.useProgram(cellPass.program);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, contentTexture); gl.uniform1i(u.uContent, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shapeTexture); gl.uniform1i(u.uShapes, 1);
    gl.uniform2f(u.uContentRes, output.width, output.height);
    gl.uniform2f(u.uCellPx, cw, ch); gl.uniform1i(u.uGlyphCount, glyphCount);
    gl.uniform1f(u.uContrast, Math.min(Math.max(config.contrast, 0.3), 3));
    gl.uniform1f(u.uExposure, Math.min(Math.max(config.exposure, 0.2), 3));
    gl.uniform1f(u.uThreshold, Math.max(config.threshold, 0.005));
    gl.uniform3f(u.uBg, bg[0], bg[1], bg[2]);
    gl.bindFramebuffer(gl.FRAMEBUFFER, cellFbo);
    gl.viewport(0, 0, cellCols, cellRows);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }

  function render() {
    if (contentDirty && uploadHtmlContentTexture(gl, contentTexture, source, sourceCtx, htmlInCanvas)) {
      contentDirty = false; cellsDirty = true;
    }
    if (config.background !== bgKey) { bgKey = config.background; bg = parseCssColor(config.background); cellsDirty = true; }
    if (config.color !== colorKey) { colorKey = config.color; fg = parseCssColor(config.color); }
    rebuildAtlas(); syncCellGrid(); renderCells();
    const w = Math.max(output.clientWidth, 1), h = Math.max(output.clientHeight, 1), dpr = output.width / w;
    const [cw, ch] = cellSizePx(dpr);
    const u = mainPass.uniforms;
    gl.useProgram(mainPass.program);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, contentTexture); gl.uniform1i(u.uContent, 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, cellTexture); gl.uniform1i(u.uCells, 1);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, atlasTexture); gl.uniform1i(u.uAtlas, 2);
    gl.uniform2f(u.uRes, w, h); gl.uniform1f(u.uDpr, dpr);
    gl.uniform2f(u.uCellPx, cw, ch); gl.uniform2f(u.uGrid, cellCols, cellRows);
    gl.uniform2f(u.uAtlasGrid, atlasCols, atlasRows); gl.uniform2f(u.uAtlasPad, atlasPad[0], atlasPad[1]);
    gl.uniform2f(u.uAtlasInner, atlasInner[0], atlasInner[1]); gl.uniform1i(u.uGlyphCount, glyphCount);
    gl.uniform2f(u.uPointer, pointer.x, pointer.y); gl.uniform1f(u.uActive, pointer.active);
    gl.uniform1f(u.uRadius, Math.max(config.radius, 1)); gl.uniform1f(u.uSoftness, config.softness);
    gl.uniform1f(u.uColored, config.colored); gl.uniform3f(u.uColor, fg[0], fg[1], fg[2]);
    gl.uniform1f(u.uBrightness, Math.min(Math.max(config.brightness, 0.2), 3));
    gl.uniform1f(u.uLegibility, Math.min(Math.max(config.legibility, 0), 1));
    gl.uniform1f(u.uScramble, Math.min(Math.max(config.scramble, 0), 1));
    gl.uniform1f(u.uScrambleSpeed, Math.min(Math.max(config.scrambleSpeed, 0), 30));
    gl.uniform1f(u.uEdgeWidth, config.edgeWidth);
    gl.uniform1f(u.uEdgeFlicker, Math.min(Math.max(config.edgeFlicker, 0), 1));
    gl.uniform1f(u.uEdgeGlow, Math.min(Math.max(config.edgeGlow, 0), 3));
    gl.uniform1f(u.uEdgeTint, config.edgeTint); gl.uniform1f(u.uAberration, Math.max(config.aberration, 0));
    gl.uniform1f(u.uPassthrough, config.passthrough); gl.uniform3f(u.uBg, bg[0], bg[1], bg[2]);
    gl.uniform1f(u.uTime, time); gl.uniform1f(u.uMaxX, contentMaxX);
    gl.uniform1f(u.uCrisp, reducedMotion || !htmlInCanvas ? 1 : 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, output.width, output.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0, lastTime = performance.now(), destroyed = false, running = false, visible = true;
  function frame(now: number) {
    if (destroyed) return;
    if (!visible) { running = false; return; }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30); lastTime = now; time += delta;
    const k = reducedMotion ? 1 : 1 - Math.exp(-delta / Math.max(config.smoothing, 1e-4));
    pointer.x += (pointer.tx - pointer.x) * k; pointer.y += (pointer.ty - pointer.y) * k;
    pointer.active += (pointer.target - pointer.active) * k;
    render();
    const settled = Math.abs(pointer.tx - pointer.x) < 0.1 && Math.abs(pointer.ty - pointer.y) < 0.1 && Math.abs(pointer.target - pointer.active) < 1e-3;
    const churning = (config.scramble > 0 && config.scrambleSpeed > 0) || (pointer.active > 1e-3 && config.edgeFlicker > 0);
    if (settled && !contentDirty && (reducedMotion || !htmlInCanvas || !churning)) {
      pointer.x = pointer.tx; pointer.y = pointer.ty; pointer.active = pointer.target; running = false; return;
    }
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!destroyed && !running && visible) { running = true; lastTime = performance.now(); raf = requestAnimationFrame(frame); } }
  wake = start;

  const observers = bindStandardObservers({
    output, content,
    onResize: () => { syncCanvasSize(); start(); },
    onVisibleChange: (v) => { visible = v; if (v) start(); },
    onMotionChange: (r) => { reducedMotion = r; start(); },
  });
  reducedMotion = observers.initialReducedMotion;
  start();

  const listenTarget = output.parentElement ?? output;
  const rectCache = createRectCache(output);
  function onPointerMove(event: PointerEvent) {
    const rect = rectCache.current;
    const x = event.clientX - rect.left, y = event.clientY - rect.top;
    if (pointer.target === 0 && pointer.active < 1e-3) { pointer.x = x; pointer.y = y; }
    pointer.tx = x; pointer.ty = y; pointer.target = 1; start();
  }
  function onPointerLeave() { pointer.target = 0; start(); }
  listenTarget.addEventListener("pointermove", onPointerMove, { passive: true });
  listenTarget.addEventListener("pointerleave", onPointerLeave, { passive: true });

  return {
    setOptions(next) {
      if (!Object.entries(next).some(([k, v]) => typeof v !== "function" && config[k as keyof typeof config] !== v)) { Object.assign(config, next); return; }
      const prev = { cell: config.cell, aspect: config.aspect, contrast: config.contrast, exposure: config.exposure, threshold: config.threshold };
      Object.assign(config, next);
      if (config.cell !== prev.cell || config.aspect !== prev.aspect || config.contrast !== prev.contrast || config.exposure !== prev.exposure || config.threshold !== prev.threshold) cellsDirty = true;
      start();
    },
    resize() { syncCanvasSize(); start(); },
    destroy() {
      destroyed = true; rectCache.destroy(); cancelAnimationFrame(raf); observers.dispose();
      listenTarget.removeEventListener("pointermove", onPointerMove);
      listenTarget.removeEventListener("pointerleave", onPointerLeave);
      gl.deleteTexture(contentTexture); gl.deleteTexture(cellTexture); gl.deleteTexture(shapeTexture); gl.deleteTexture(atlasTexture);
      gl.deleteFramebuffer(cellFbo);
      gl.deleteProgram(cellPass.program); gl.deleteShader(cellPass.vertexShader); gl.deleteShader(cellPass.fragmentShader);
      gl.deleteProgram(mainPass.program); gl.deleteShader(mainPass.vertexShader); gl.deleteShader(mainPass.fragmentShader);
      gl.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
