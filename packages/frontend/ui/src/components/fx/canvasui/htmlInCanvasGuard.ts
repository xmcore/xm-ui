type PaintableCanvas = HTMLCanvasElement & {
  onpaint?: (() => void) | null;
};

export interface HtmlInCanvasGuardOptions {
  source: HTMLCanvasElement;
  output: HTMLCanvasElement;
  onFallback: () => void;
  timeoutMs?: number;
}

/** 抽样检查 source 画布是否真正绘制出了非全透明像素，避免空帧误判为已就绪 */
function hasNonEmptyPixels(canvas: HTMLCanvasElement): boolean {
  const w = canvas.width;
  const h = canvas.height;
  if (w <= 0 || h <= 0) return false;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  try {
    const points: Array<[number, number]> = [
      [Math.floor(w * 0.5), Math.floor(h * 0.5)],
      [Math.floor(w * 0.25), Math.floor(h * 0.5)],
      [Math.floor(w * 0.75), Math.floor(h * 0.5)],
      [Math.floor(w * 0.5), Math.floor(h * 0.25)],
      [Math.floor(w * 0.5), Math.floor(h * 0.75)],
    ];
    for (const [x, y] of points) {
      const data = ctx.getImageData(x, y, 1, 1).data;
      if (data[3] > 0) return true;
    }
    return false;
  } catch {
    // 跨域 tainted 等异常时不误杀
    return true;
  }
}

/**
 * 监控 HTML-in-Canvas 与 WebGL2 渲染健康状态：
 * 1. WebGL2 上下文丢失或获取失败时立即回退到普通 DOM 渲染；
 * 2. 若浏览器虽暴露 drawElementImage/requestPaint，但挂载后超时未触发有效非空绘制，
 *    自动触发回退避免子元素被 <canvas layoutsubtree> 隐藏而出现白屏。
 */
export function guardHtmlInCanvas(options: HtmlInCanvasGuardOptions): () => void {
  const { source, output, onFallback, timeoutMs = 350 } = options;
  const paintable = source as PaintableCanvas;
  let disposed = false;
  let painted = false;
  let timer = 0;

  const triggerFallback = () => {
    if (disposed) return;
    disposed = true;
    window.clearTimeout(timer);
    onFallback();
  };

  const onContextLost = (e: Event) => {
    e.preventDefault();
    triggerFallback();
  };
  output.addEventListener('webglcontextlost', onContextLost);

  const origOnPaint = paintable.onpaint;
  if (typeof origOnPaint === 'function') {
    paintable.onpaint = () => {
      try {
        origOnPaint();
        if (source.width > 0 && source.height > 0 && hasNonEmptyPixels(source)) {
          painted = true;
          window.clearTimeout(timer);
        }
      } catch {
        triggerFallback();
      }
    };
  }

  timer = window.setTimeout(() => {
    const gl = output.getContext('webgl2');
    if (!painted || !gl || gl.isContextLost()) {
      triggerFallback();
    }
  }, timeoutMs);

  return () => {
    disposed = true;
    window.clearTimeout(timer);
    output.removeEventListener('webglcontextlost', onContextLost);
    if (paintable.onpaint && origOnPaint) {
      paintable.onpaint = origOnPaint;
    }
  };
}
