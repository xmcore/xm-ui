/** 沉浸播控氛围色：封面 / 视频帧 / 品牌兜底统一调色盘 */

export type AmbientPaletteSource = 'cover' | 'poster' | 'frame' | 'brand' | 'custom';

export interface AmbientPalette {
  primary: string;
  secondary: string;
  /** 无封面碟心占位 CSS 渐变 */
  surface: string;
  /** 粒子多色 */
  colors: string[];
  source: AmbientPaletteSource;
}

const FALLBACK_HEX = '#e91e63';
const paletteCache = new Map<string, AmbientPalette>();
const pending = new Map<string, Promise<AmbientPalette>>();

let sharedCanvas: HTMLCanvasElement | null = null;
let sharedCtx: CanvasRenderingContext2D | null = null;

function ensureCanvas(): CanvasRenderingContext2D | null {
  if (typeof document === 'undefined') return null;
  if (!sharedCanvas) {
    sharedCanvas = document.createElement('canvas');
    sharedCanvas.width = 32;
    sharedCanvas.height = 32;
    sharedCtx = sharedCanvas.getContext('2d', { willReadFrequently: true });
  }
  return sharedCtx;
}

export function readBrandPrimary(): string {
  if (typeof document === 'undefined') return FALLBACK_HEX;
  try {
    const css = getComputedStyle(document.documentElement).getPropertyValue('--brand').trim();
    if (css && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(css)) return css;
    const css2 = getComputedStyle(document.documentElement).getPropertyValue('--brand-primary').trim();
    if (css2 && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(css2)) return css2;
  } catch {
    /* ignore */
  }
  return FALLBACK_HEX;
}

/** @deprecated 请使用 `brandFallbackPalette().primary` */
export const DEFAULT_PARTICLE_COLOR = FALLBACK_HEX;

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const h = hex.replace('#', '').trim();
  if (h.length === 3) {
    return {
      r: parseInt(h[0] + h[0], 16),
      g: parseInt(h[1] + h[1], 16),
      b: parseInt(h[2] + h[2], 16),
    };
  }
  if (h.length !== 6) return null;
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

function rgbToHex(r: number, g: number, b: number): string {
  const to = (x: number) => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return [h * 360, s, l];
}

function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let rp = 0, gp = 0, bp = 0;
  if (h < 60) { rp = c; gp = x; }
  else if (h < 120) { rp = x; gp = c; }
  else if (h < 180) { gp = c; bp = x; }
  else if (h < 240) { gp = x; bp = c; }
  else if (h < 300) { rp = x; bp = c; }
  else { rp = c; bp = x; }
  return { r: (rp + m) * 255, g: (gp + m) * 255, b: (bp + m) * 255 };
}

function vibrancyScore(s: number, v: number): number {
  if (v < 0.18) return 0;
  if (s < 0.15) return 0;
  const satMatch = 1 - Math.abs(s - 0.82);
  const valMatch = 1 - Math.abs(v - 0.72);
  return satMatch * 0.6 + valMatch * 0.4;
}

function buildPaletteFromRgb(
  r: number,
  g: number,
  b: number,
  source: AmbientPaletteSource,
): AmbientPalette {
  const [h, s, l] = rgbToHsl(r, g, b);
  const primary = rgbToHex(r, g, b);
  const secRgb = hslToRgb((h + 32) % 360, Math.min(1, s * 0.92), Math.min(0.85, l + 0.08));
  const secondary = rgbToHex(secRgb.r, secRgb.g, secRgb.b);
  const surfA = hslToRgb(h, Math.min(1, s * 0.75), Math.min(0.55, l + 0.05));
  const surfB = hslToRgb((h + 48) % 360, Math.min(1, s * 0.7), Math.min(0.38, l - 0.12));
  const surface = `linear-gradient(135deg, ${rgbToHex(surfA.r, surfA.g, surfA.b)} 0%, ${rgbToHex(surfB.r, surfB.g, surfB.b)} 100%)`;
  const accent = hslToRgb((h + 18) % 360, Math.min(1, s * 0.85), Math.min(0.78, l + 0.12));
  const colors = [
    primary,
    secondary,
    rgbToHex(accent.r, accent.g, accent.b),
    rgbToHex(Math.min(255, r + 40), Math.min(255, g + 40), Math.min(255, b + 40)),
  ];
  return { primary, secondary, surface, colors, source };
}

export function derivePaletteFromHex(hex: string, hueShiftDeg = 0, source: AmbientPaletteSource = 'brand'): AmbientPalette {
  const rgb = hexToRgb(hex) || hexToRgb(FALLBACK_HEX)!;
  const [h, s, l] = rgbToHsl(rgb.r, rgb.g, rgb.b);
  const shifted = hslToRgb((h + hueShiftDeg + 360) % 360, s, l);
  return buildPaletteFromRgb(shifted.r, shifted.g, shifted.b, source);
}

export function brandFallbackPalette(): AmbientPalette {
  return derivePaletteFromHex(readBrandPrimary(), 0, 'brand');
}

export function extractPaletteFromImageData(data: Uint8ClampedArray): AmbientPalette | null {
  const candidates: { r: number; g: number; b: number; score: number }[] = [];
  for (let i = 0; i < data.length; i += 8) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 180) continue;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const s = max === 0 ? 0 : (max - min) / max;
    const v = max / 255;
    const score = vibrancyScore(s, v);
    if (score > 0) candidates.push({ r, g, b, score });
  }
  candidates.sort((a, b) => b.score - a.score);
  if (!candidates.length) return null;
  const top = candidates[0];
  return buildPaletteFromRgb(top.r, top.g, top.b, 'cover');
}

export function extractPaletteFromImageElement(
  img: CanvasImageSource,
  source: AmbientPaletteSource = 'cover',
): AmbientPalette | null {
  const ctx = ensureCanvas();
  if (!ctx || !sharedCanvas) return null;
  try {
    ctx.clearRect(0, 0, 32, 32);
    ctx.drawImage(img, 0, 0, 32, 32);
    const data = ctx.getImageData(0, 0, 32, 32).data;
    const palette = extractPaletteFromImageData(data);
    if (palette) return { ...palette, source };
  } catch {
    /* CORS 等 */
  }
  return null;
}

export function extractPaletteFromVideoFrame(video: HTMLVideoElement): AmbientPalette | null {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return null;
  return extractPaletteFromImageElement(video, 'frame');
}

function loadImage(src: string, anonymous = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (anonymous) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('image load failed'));
    img.src = src;
  });
}

export async function resolveAmbientPaletteFromCover(
  rawUrl: string,
  cacheKey?: string,
): Promise<AmbientPalette> {
  if (!rawUrl?.trim()) return brandFallbackPalette();
  const key = cacheKey || rawUrl;
  const hit = paletteCache.get(key);
  if (hit) return hit;
  const inflight = pending.get(key);
  if (inflight) return inflight;

  const task = (async () => {
    try {
      let img: HTMLImageElement;
      const isRemoteHttp = /^https?:\/\//i.test(rawUrl);
      try {
        img = await loadImage(rawUrl, isRemoteHttp);
      } catch {
        img = await loadImage(rawUrl, false);
      }
      const palette = extractPaletteFromImageElement(img, rawUrl.includes('poster') ? 'poster' : 'cover');
      if (palette) {
        paletteCache.set(key, palette);
        if (paletteCache.size > 400) {
          const first = paletteCache.keys().next().value;
          if (first) paletteCache.delete(first);
        }
        return palette;
      }
    } catch {
      /* fallthrough */
    }
    const fallback = brandFallbackPalette();
    paletteCache.set(key, fallback);
    return fallback;
  })();

  pending.set(key, task);
  try {
    return await task;
  } finally {
    pending.delete(key);
  }
}

export async function extractDominantColor(imgUrl: string): Promise<string> {
  const palette = await resolveAmbientPaletteFromCover(imgUrl);
  return palette.primary;
}

export function getAestheticFallbackBackground(seed: string = 'music'): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hueShift = (Math.abs(hash) % 20) - 10;
  return derivePaletteFromHex(readBrandPrimary(), hueShift, 'brand').surface;
}
