import type { PaintableCanvas, ElementImageContext } from "../shared/glVanillaUtils";
import { paintFallbackSnapshot } from "../shared/glFallbackSnapshot";
import { FALLBACK_CAPTURE_DELAY, CHARSETS, MAX_GLYPHS, type AsciiSweepCharset, type AsciiSweepSlot } from "./AsciiSweepTypes";

export interface SlotState {
  source: HTMLCanvasElement;
  content: HTMLElement;
  ctx: ElementImageContext | null;
  paintable: PaintableCanvas;
  texture: WebGLTexture;
  fallbackCanvas: HTMLCanvasElement | null;
  dirty: boolean;
  stamp: number;
  captureTimer: number;
  captureDeadline: number;
  scrollTimer: number;
  capturedScrollLeft: number;
  capturedScrollTop: number;
  captureErrorLogged: boolean;
  uploadErrorLogged: boolean;
}

export function createSlotStates(
  gl: WebGL2RenderingContext,
  slots: [AsciiSweepSlot, AsciiSweepSlot],
  wake: () => void,
  isDestroyed: () => boolean,
) {
  function createSlotTexture(): WebGLTexture {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    return t;
  }

  const firstCtx = slots[0].source.getContext("2d") as ElementImageContext | null;
  const htmlInCanvas = Boolean(
    firstCtx && typeof firstCtx.drawElementImage === "function" &&
    typeof (slots[0].source as PaintableCanvas).requestPaint === "function",
  );

  const states: SlotState[] = slots.map((slot, index) => ({
    source: slot.source, content: slot.content,
    ctx: index === 0 ? firstCtx : (slot.source.getContext("2d") as ElementImageContext | null),
    paintable: slot.source as PaintableCanvas,
    texture: createSlotTexture(), fallbackCanvas: null,
    dirty: false, stamp: 0, captureTimer: 0, captureDeadline: 0, scrollTimer: 0,
    capturedScrollLeft: 0, capturedScrollTop: 0, captureErrorLogged: false, uploadErrorLogged: false,
  }));

  if (htmlInCanvas) {
    for (const state of states) {
      state.paintable.onpaint = () => {
        try { state.ctx!.reset(); state.ctx!.drawElementImage!(state.content, 0, 0); state.dirty = true; wake(); } catch {}
      };
    }
  }

  function captureFallback(state: SlotState) {
    window.clearTimeout(state.captureTimer); window.clearTimeout(state.scrollTimer);
    state.captureTimer = 0; state.scrollTimer = 0;
    try {
      paintFallbackSnapshot(state.content, state.source);
      if (isDestroyed()) return;
      state.fallbackCanvas = state.source;
      state.capturedScrollLeft = state.content.scrollLeft; state.capturedScrollTop = state.content.scrollTop;
      state.dirty = true; state.captureErrorLogged = false; wake();
    } catch (error) {
      if (!isDestroyed() && !state.captureErrorLogged) {
        state.captureErrorLogged = true;
        console.warn("AsciiSweep could not capture its HTML fallback:", error);
      }
    }
  }

  function queueCapture(state: SlotState, immediate = false) {
    if (htmlInCanvas || isDestroyed()) return;
    const delay = immediate ? 0 : FALLBACK_CAPTURE_DELAY, deadline = performance.now() + delay;
    if (state.captureTimer && state.captureDeadline <= deadline) return;
    window.clearTimeout(state.captureTimer);
    state.captureDeadline = deadline;
    state.captureTimer = window.setTimeout(() => captureFallback(state), delay);
  }

  function requestCapture(immediate = false) {
    for (const state of states) {
      if (htmlInCanvas) state.paintable.requestPaint?.();
      else queueCapture(state, immediate);
    }
  }

  function applyStacking(shown: 0 | 1, backgroundCss: string) {
    states.forEach((state, index) => {
      const front = index === shown;
      const layer = htmlInCanvas ? state.source : state.content;
      layer.style.zIndex = front ? "1" : "0";
      layer.style.pointerEvents = front ? "" : "none";
      state.content.style.backgroundColor = backgroundCss;
      if (front) layer.removeAttribute("aria-hidden");
      else layer.setAttribute("aria-hidden", "true");
      layer.inert = !front;
    });
  }

  function uploadSlot(state: SlotState) {
    const bitmap = htmlInCanvas ? state.source : state.fallbackCanvas;
    if (!bitmap || !state.dirty || bitmap.width < 1 || bitmap.height < 1) return;
    state.dirty = false;
    try {
      gl.bindTexture(gl.TEXTURE_2D, state.texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
      gl.generateMipmap(gl.TEXTURE_2D);
      state.stamp = performance.now(); state.uploadErrorLogged = false;
    } catch (error) {
      if (!state.uploadErrorLogged) { state.uploadErrorLogged = true; console.warn("AsciiSweep could not upload a panel texture:", error); }
    }
  }

  return { htmlInCanvas, states, captureFallback, queueCapture, requestCapture, applyStacking, uploadSlot };
}

export function resolveSweepBacking(
  content: Element,
  backgroundOpt: string,
  colorOpt: string,
  probeCtx: CanvasRenderingContext2D | null,
) {
  const parseColor = (value: string): [number, number, number] | null => {
    if (!probeCtx || !value) return null;
    probeCtx.clearRect(0, 0, 1, 1); probeCtx.fillStyle = "#000"; probeCtx.fillStyle = value;
    const resolved = probeCtx.fillStyle;
    probeCtx.clearRect(0, 0, 1, 1); probeCtx.fillStyle = resolved; probeCtx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
    return a === 0 ? null : [r / 255, g / 255, b / 255];
  };
  let resolved: [number, number, number] | null = null, resolvedCss: string | null = null;
  if (backgroundOpt && backgroundOpt !== "auto") {
    resolved = parseColor(backgroundOpt);
    if (resolved) resolvedCss = backgroundOpt;
  }
  if (!resolved) {
    let el: Element | null = content;
    while (el) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== "transparent") {
        const parsed = parseColor(bg);
        if (parsed) { resolved = parsed; resolvedCss = bg; break; }
      }
      el = el.parentElement;
    }
  }
  const backingRgb: [number, number, number] = resolved ?? [1, 1, 1];
  const backingLum = 0.299 * backingRgb[0] + 0.587 * backingRgb[1] + 0.114 * backingRgb[2];
  return {
    backingRgb, backingLum,
    backgroundCss: resolvedCss ?? "#ffffff",
    inkRgb: parseColor(colorOpt) ?? ([0.29, 0.87, 0.5] as [number, number, number]),
  };
}

export function resolveSweepGlyphs(glyphs: number[], charset: AsciiSweepCharset, glyphData: Uint32Array): number {
  const ramp = glyphs.length > 1 ? glyphs : (CHARSETS[charset] ?? CHARSETS.ascii);
  const count = Math.min(ramp.length, MAX_GLYPHS);
  glyphData.fill(0);
  for (let i = 0; i < count; i++) glyphData[i] = ramp[i] >>> 0;
  return count;
}
