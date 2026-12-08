import type { ElementImageContext, PaintableCanvas } from "./glVanillaUtils";

export function syncHtmlInCanvasSize(
  output: HTMLCanvasElement,
  source: HTMLCanvasElement,
  paintable: PaintableCanvas,
  htmlInCanvas: boolean,
  content?: Element,
  maxDpr = 2,
): { dpr: number; width: number; height: number; contentMaxX: number } {
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  const width = Math.max(1, Math.round(output.clientWidth * dpr));
  const height = Math.max(1, Math.round(output.clientHeight * dpr));
  if (output.width !== width || output.height !== height) {
    output.width = width;
    output.height = height;
  }
  const contentMaxX = content
    ? Math.min(1, Math.max(0.05, content.clientWidth / Math.max(output.clientWidth, 1)))
    : 1;
  if (htmlInCanvas) {
    const cssWidth = Math.max(1, Math.round(source.clientWidth));
    const cssHeight = Math.max(1, Math.round(source.clientHeight));
    if (source.width !== cssWidth * dpr || source.height !== cssHeight * dpr) {
      source.width = cssWidth * dpr;
      source.height = cssHeight * dpr;
    }
    paintable.requestPaint!();
  }
  return { dpr, width, height, contentMaxX };
}

export function uploadHtmlContentTexture(
  gl: WebGL2RenderingContext,
  contentTexture: WebGLTexture,
  source: HTMLCanvasElement,
  sourceCtx: ElementImageContext | null,
  htmlInCanvas: boolean,
  mipmap = false,
): boolean {
  if (!htmlInCanvas) return false;
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  if (mipmap) gl.generateMipmap(gl.TEXTURE_2D);
  sourceCtx?.clearRect(0, 0, source.width, source.height);
  return true;
}

export function bindStandardObservers(opts: {
  output: Element;
  content?: Element;
  onResize: () => void;
  onVisibleChange: (visible: boolean) => void;
  onMotionChange: (reduced: boolean) => void;
}) {
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const handleMotion = () => opts.onMotionChange(motionQuery.matches);
  motionQuery.addEventListener("change", handleMotion);

  const resizeObserver = new ResizeObserver(opts.onResize);
  resizeObserver.observe(opts.output);
  if (opts.content && opts.content !== opts.output) {
    resizeObserver.observe(opts.content);
  }

  const intersection = new IntersectionObserver((entries) => {
    opts.onVisibleChange(entries[0]?.isIntersecting ?? true);
  });
  intersection.observe(opts.output);

  return {
    initialReducedMotion: motionQuery.matches,
    dispose: () => {
      motionQuery.removeEventListener("change", handleMotion);
      resizeObserver.disconnect();
      intersection.disconnect();
    },
  };
}
