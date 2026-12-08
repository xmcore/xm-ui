/**
 * 图表公共品牌色板（100% 跟随当前产品 var(--brand) / var(--brand-rgb)）
 */

import { generateHarmonyColors, generatePalette } from '../color/colorMath';

export const CHART_BRAND_PRIMARY = 'var(--brand, #2563eb)';

export const CHART_BRAND_PALETTE: string[] = [
  'var(--brand, #2563eb)',
  'color-mix(in srgb, var(--brand, #2563eb) 80%, transparent)',
  'color-mix(in srgb, var(--brand, #2563eb) 60%, transparent)',
  'color-mix(in srgb, var(--brand, #2563eb) 42%, transparent)',
  'color-mix(in srgb, var(--brand, #2563eb) 28%, transparent)',
  'color-mix(in srgb, var(--brand, #2563eb) 72%, #0f172a)',
  'color-mix(in srgb, var(--brand, #2563eb) 52%, #0f172a)',
  'color-mix(in srgb, var(--brand, #2563eb) 65%, #ffffff)',
  'color-mix(in srgb, var(--brand, #2563eb) 45%, #ffffff)',
];

/** 基于任意品牌主色派生多维度图表配色序列 */
export function createChartPaletteFromHex(primaryHex: string): string[] {
  const shades = generatePalette(primaryHex, 'arco');
  const harmonies = generateHarmonyColors(primaryHex, 'tetradic');
  return [
    shades[5]?.hex ?? primaryHex,
    harmonies[1] ?? shades[4]?.hex ?? primaryHex,
    harmonies[2] ?? shades[7]?.hex ?? primaryHex,
    harmonies[3] ?? shades[3]?.hex ?? primaryHex,
    shades[8]?.hex ?? primaryHex,
    shades[2]?.hex ?? primaryHex,
  ];
}
