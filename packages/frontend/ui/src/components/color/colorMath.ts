/**
 * @xmcore/ui 色彩科学计算纯函数引擎（与后端 Rust xm-color 数学契约 100% 对齐）
 */

export interface RgbColor { r: number; g: number; b: number }
export interface HslColor { h: number; s: number; l: number }
export interface HsvColor { h: number; s: number; v: number }
export interface OklchColor { l: number; c: number; h: number }

export type PaletteAlgorithm = 'arco' | 'oklch';
export type ContrastLevel = 'AAA' | 'AA' | 'AALarge' | 'Fail';
export type TokenFormat = 'css' | 'scss' | 'unocss' | 'tailwind' | 'json' | 'typescript';
export type HarmonyRule = 'complementary' | 'analogous' | 'triadic' | 'tetradic' | 'split';
export type ColorBlindnessMode = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

export interface PaletteShade {
  step: number;
  hex: string;
  isPrimary: boolean;
  contrastOnWhite: number;
  contrastOnBlack: number;
  recommendedText: string;
}

export interface ContrastReport {
  foreground: string;
  background: string;
  ratio: number;
  normalText: ContrastLevel;
  largeText: ContrastLevel;
  uiComponent: boolean;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const mod360 = (h: number) => ((h % 360) + 360) % 360;

export function normalizeHex(hex: string): string | null {
  const raw = hex.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(raw)) {
    return `#${raw.split('').map(c => c + c).join('').toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(raw) || /^[0-9a-fA-F]{8}$/.test(raw)) {
    return `#${raw.slice(0, 6).toUpperCase()}`;
  }
  return null;
}

/** 读取当前运行产品的品牌主色 HEX（从 CSS 变量 `--brand` 解析，回落星码蓝） */
export function readBrandHex(fallback = '#2F7EF6'): string {
  if (typeof document !== 'undefined') {
    const raw = getComputedStyle(document.documentElement).getPropertyValue('--brand');
    const norm = raw ? normalizeHex(raw) : null;
    if (norm) return norm;
  }
  return normalizeHex(fallback) ?? '#2F7EF6';
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex) ?? '#4F46E5';
  return {
    r: parseInt(norm.slice(1, 3), 16),
    g: parseInt(norm.slice(3, 5), 16),
    b: parseInt(norm.slice(5, 7), 16),
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function rgbToHsv({ r, g, b }: RgbColor): HsvColor {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  if (d > 1e-7) {
    if (max === rn) h = 60 * (((gn - bn) / d + 6) % 6);
    else if (max === gn) h = 60 * ((bn - rn) / d + 2);
    else h = 60 * ((rn - gn) / d + 4);
  }
  return { h, s: max === 0 ? 0 : (d / max) * 100, v: max * 100 };
}

export function hsvToRgb({ h, s, v }: HsvColor): RgbColor {
  const hh = mod360(h), ss = clamp(s / 100, 0, 1), vv = clamp(v / 100, 0, 1);
  const c = vv * ss;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = vv - c;
  let r1 = 0, g1 = 0, b1 = 0;
  if (hh < 60) [r1, g1, b1] = [c, x, 0];
  else if (hh < 120) [r1, g1, b1] = [x, c, 0];
  else if (hh < 180) [r1, g1, b1] = [0, c, x];
  else if (hh < 240) [r1, g1, b1] = [0, x, c];
  else if (hh < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2, d = max - min;
  if (d < 1e-7) return { h: 0, s: 0, l: l * 100 };
  const s = d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (max === rn) h = 60 * (((gn - bn) / d + 6) % 6);
  else if (max === gn) h = 60 * ((bn - rn) / d + 2);
  else h = 60 * ((rn - gn) / d + 4);
  return { h, s: s * 100, l: l * 100 };
}

const srgbToLinear = (c: number) => {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
};

const linearToSrgb = (v: number) => {
  const cl = clamp(v, 0, 1);
  const s = cl <= 0.0031308 ? 12.92 * cl : 1.055 * Math.pow(cl, 1 / 2.4) - 0.055;
  return Math.round(clamp(s * 255, 0, 255));
};

export function rgbToOklch(rgb: RgbColor): OklchColor {
  const r = srgbToLinear(rgb.r), g = srgbToLinear(rgb.g), b = srgbToLinear(rgb.b);
  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const l = 0.2104542553 * l_ + 0.7936177850 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.4285922050 * m_ + 0.4505937099 * s_;
  const bv = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.8086757660 * s_;
  const c = Math.hypot(a, bv);
  const h = c < 1e-6 ? 0 : mod360((Math.atan2(bv, a) * 180) / Math.PI);
  return { l, c, h };
}

export function oklchToRgb({ l, c, h }: OklchColor): RgbColor {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad), b = c * Math.sin(rad);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855480 * b;
  const ll = l_ * l_ * l_, mm = m_ * m_ * m_, ss = s_ * s_ * s_;
  return {
    r: linearToSrgb(4.0767416621 * ll - 3.3077115913 * mm + 0.2309699292 * ss),
    g: linearToSrgb(-1.2684380046 * ll + 2.6097574011 * mm - 0.3413193965 * ss),
    b: linearToSrgb(-0.0041960863 * ll - 0.7034186147 * mm + 1.7076147010 * ss),
  };
}

export function relativeLuminance(rgb: RgbColor): number {
  return 0.2126 * srgbToLinear(rgb.r) + 0.7152 * srgbToLinear(rgb.g) + 0.0722 * srgbToLinear(rgb.b);
}

export function assessContrast(fgHex: string, bgHex: string): ContrastReport {
  const fg = hexToRgb(fgHex), bg = hexToRgb(bgHex);
  const l1 = relativeLuminance(fg), l2 = relativeLuminance(bg);
  const ratio = Math.round(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)) * 100) / 100;
  return {
    foreground: rgbToHex(fg),
    background: rgbToHex(bg),
    ratio,
    normalText: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'Fail',
    largeText: ratio >= 4.5 ? 'AAA' : ratio >= 3 ? 'AALarge' : 'Fail',
    uiComponent: ratio >= 3,
  };
}

export function suggestCompliantHex(fgHex: string, bgHex: string, targetRatio = 4.5): string {
  const current = assessContrast(fgHex, bgHex);
  if (current.ratio >= targetRatio) return current.foreground;
  const fgOk = rgbToOklch(hexToRgb(fgHex));
  const bgLum = relativeLuminance(hexToRgb(bgHex));
  const darken = bgLum > 0.45;
  for (let i = 1; i <= 80; i++) {
    const nextL = darken ? Math.max(0.05, fgOk.l - i * 0.01) : Math.min(0.98, fgOk.l + i * 0.01);
    const cand = rgbToHex(oklchToRgb({ ...fgOk, l: nextL }));
    if (assessContrast(cand, bgHex).ratio >= targetRatio) return cand;
  }
  return darken ? '#111827' : '#FFFFFF';
}

export function generatePalette(primaryHex: string, algorithm: PaletteAlgorithm = 'arco'): PaletteShade[] {
  const rgb = hexToRgb(primaryHex);
  const hsv = rgbToHsv(rgb);
  const ok = rgbToOklch(rgb);

  return Array.from({ length: 10 }, (_, idx) => {
    const step = idx + 1;
    let hex = rgbToHex(rgb);
    if (step !== 6) {
      if (algorithm === 'arco') {
        const isLight = step < 6;
        const dist = isLight ? 6 - step : step - 6;
        const h = (hsv.h >= 60 && hsv.h <= 240)
          ? mod360(hsv.h + (isLight ? -2 * dist : 2 * dist))
          : mod360(hsv.h + (isLight ? 2 * dist : -2 * dist));
        const s = isLight
          ? (hsv.s <= 9 ? hsv.s : Math.max(9, hsv.s - ((hsv.s - 9) / 5) * dist))
          : Math.min(100, hsv.s + ((100 - hsv.s) / 4) * dist);
        const v = isLight
          ? Math.min(100, hsv.v + ((100 - hsv.v) / 5) * dist)
          : Math.max(30, hsv.v - ((hsv.v - 30) / 4) * dist);
        hex = rgbToHex(hsvToRgb({ h, s, v }));
      } else {
        const lMap: Record<number, number> = {
          1: 0.97, 2: 0.92, 3: 0.85, 4: 0.76,
          5: clamp(ok.l + (0.76 - ok.l) * 0.45, 0.55, 0.75),
          7: clamp(ok.l * 0.86, 0.32, 0.56),
          8: clamp(ok.l * 0.72, 0.25, 0.46),
          9: clamp(ok.l * 0.58, 0.18, 0.36),
          10: clamp(ok.l * 0.44, 0.12, 0.28),
        };
        const cMap: Record<number, number> = {
          1: 0.16, 2: 0.32, 3: 0.52, 4: 0.74, 5: 0.90, 7: 0.96, 8: 0.88, 9: 0.76, 10: 0.62,
        };
        hex = rgbToHex(oklchToRgb({ l: lMap[step], c: clamp(ok.c * cMap[step], 0, 0.37), h: ok.h }));
      }
    }
    const onWhite = assessContrast(hex, '#FFFFFF').ratio;
    const onBlack = assessContrast(hex, '#111827').ratio;
    return {
      step,
      hex,
      isPrimary: step === 6,
      contrastOnWhite: onWhite,
      contrastOnBlack: onBlack,
      recommendedText: onWhite >= 4.5 || onWhite >= onBlack ? '#FFFFFF' : '#111827',
    };
  });
}

export function generateHarmonyColors(baseHex: string, rule: HarmonyRule): string[] {
  const hsv = rgbToHsv(hexToRgb(baseHex));
  const offsets: Record<HarmonyRule, number[]> = {
    complementary: [0, 180],
    analogous: [-30, 0, 30],
    triadic: [0, 120, 240],
    tetradic: [0, 90, 180, 270],
    split: [0, 150, 210],
  };
  return offsets[rule].map(d => rgbToHex(hsvToRgb({ ...hsv, h: mod360(hsv.h + d) })));
}

export function simulateColorBlindness(hex: string, mode: ColorBlindnessMode): string {
  if (mode === 'none') return normalizeHex(hex) ?? '#4F46E5';
  const { r, g, b } = hexToRgb(hex);
  const matrices: Record<Exclude<ColorBlindnessMode, 'none'>, number[]> = {
    protanopia: [0.567, 0.433, 0, 0.558, 0.442, 0, 0, 0.242, 0.758],
    deuteranopia: [0.625, 0.375, 0, 0.7, 0.3, 0, 0, 0.3, 0.7],
    tritanopia: [0.95, 0.05, 0, 0, 0.433, 0.567, 0, 0.475, 0.525],
    achromatopsia: [0.299, 0.587, 0.114, 0.299, 0.587, 0.114, 0.299, 0.587, 0.114],
  };
  const m = matrices[mode];
  return rgbToHex({
    r: m[0] * r + m[1] * g + m[2] * b,
    g: m[3] * r + m[4] * g + m[5] * b,
    b: m[6] * r + m[7] * g + m[8] * b,
  });
}

export function compilePaletteTokens(name: string, shades: PaletteShade[], format: TokenFormat): string {
  const prefix = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'brand';
  if (format === 'css') {
    return [':root {', ...shades.map(s => `  --${prefix}-${s.step}: ${s.hex};`), '}'].join('\n');
  }
  if (format === 'scss') {
    return shades.map(s => `$${prefix}-${s.step}: ${s.hex};`).join('\n');
  }
  if (format === 'unocss' || format === 'tailwind') {
    const entries = shades.map(s => `    ${s.step === 1 ? 50 : Math.min(950, s.step * 100 - 50)}: '${s.hex}',`);
    return `colors: {\n  '${prefix}': {\n${entries.join('\n')}\n  },\n}`;
  }
  if (format === 'json') {
    const obj: Record<string, string> = {};
    for (const s of shades) obj[String(s.step)] = s.hex;
    return JSON.stringify({ [prefix]: obj }, null, 2);
  }
  const camel = prefix.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
  return [`export const ${camel}Palette = {`, ...shades.map(s => `  ${s.step}: '${s.hex}',`), '} as const;'].join('\n');
}
