import { CHARSETS, MAX_GLYPHS, type AsciifyCharset } from "./AsciifyTypes";

const MASK_SCALE = 0.5;

export function buildAsciifyTextMask(
  content: HTMLElement,
  output: HTMLCanvasElement,
  maskCanvas: HTMLCanvasElement,
  maskCtx: CanvasRenderingContext2D | null,
): boolean {
  if (!maskCtx) return false;
  const bounds = output.getBoundingClientRect();
  const width = Math.max(1, Math.round(bounds.width * MASK_SCALE));
  const height = Math.max(1, Math.round(bounds.height * MASK_SCALE));
  if (maskCanvas.width !== width || maskCanvas.height !== height) {
    maskCanvas.width = width;
    maskCanvas.height = height;
  }
  maskCtx.clearRect(0, 0, width, height);
  maskCtx.fillStyle = "#fff";
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  let node: Node | null;
  while ((node = walker.nextNode())) {
    if (!node.textContent?.trim()) continue;
    const parent = node.parentElement;
    if (!parent || (parent.checkVisibility && !parent.checkVisibility())) continue;
    range.selectNodeContents(node);
    const rects = range.getClientRects();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (r.width < 1 || r.height < 1 || r.bottom < bounds.top || r.top > bounds.bottom) continue;
      maskCtx.fillRect(
        (r.left - bounds.left - 1) * MASK_SCALE,
        (r.top - bounds.top - 1) * MASK_SCALE,
        (r.width + 2) * MASK_SCALE,
        (r.height + 2) * MASK_SCALE,
      );
    }
  }
  const fields = content.querySelectorAll("input, textarea, select");
  for (let i = 0; i < fields.length; i++) {
    const r = fields[i].getBoundingClientRect();
    if (r.width < 1 || r.height < 1 || r.bottom < bounds.top || r.top > bounds.bottom) continue;
    maskCtx.fillRect(
      (r.left - bounds.left) * MASK_SCALE,
      (r.top - bounds.top) * MASK_SCALE,
      r.width * MASK_SCALE,
      r.height * MASK_SCALE,
    );
  }
  return true;
}

export function resolveAsciifyBacking(
  content: Element,
  probeCtx: CanvasRenderingContext2D | null,
): { rgb: [number, number, number]; lum: number } {
  let rgb: [number, number, number] = [1, 1, 1];
  if (probeCtx) {
    let el: Element | null = content;
    while (el) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== "transparent") {
        probeCtx.clearRect(0, 0, 1, 1);
        probeCtx.fillStyle = bg;
        probeCtx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
        if (a > 0) { rgb = [r / 255, g / 255, b / 255]; break; }
      }
      el = el.parentElement;
    }
  }
  const lum = 0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2];
  return { rgb, lum };
}

export function resolveAsciifyGlyphs(glyphs: number[], charset: AsciifyCharset, glyphData: Uint32Array): number {
  const ramp = glyphs.length > 1 ? glyphs : (CHARSETS[charset] ?? CHARSETS.ascii);
  const count = Math.min(ramp.length, MAX_GLYPHS);
  glyphData.fill(0);
  for (let i = 0; i < count; i++) glyphData[i] = ramp[i] >>> 0;
  return count;
}
