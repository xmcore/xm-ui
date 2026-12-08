/** 将 CSS 颜色（含 var / rgba / hsl）规范为 THREE.Color 可接受的 #rrggbb，避免 rgba 透明度警告 */
import * as THREE from 'three';

const FALLBACK = '#e11d48';

function tryCanvasHex(css: string): string | null {
  try {
    const ctx = document.createElement('canvas').getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = FALLBACK;
    ctx.fillStyle = css;
    const out = ctx.fillStyle;
    return typeof out === 'string' && out.startsWith('#') ? out : null;
  } catch {
    return null;
  }
}

export function parseCssColorForThree(raw?: string): THREE.Color {
  const fb = new THREE.Color(FALLBACK);
  if (typeof document === 'undefined') return fb;

  const root = getComputedStyle(document.documentElement);
  const candidates = [
    (raw || '').trim(),
    root.getPropertyValue('--brand').trim(),
    root.getPropertyValue('--brand-primary').trim(),
    FALLBACK,
  ].filter(Boolean);

  for (const css of candidates) {
    if (/^#([0-9a-f]{3,8})$/i.test(css)) {
      try { return new THREE.Color(css); } catch { /* next */ }
    }
    const hex = tryCanvasHex(css);
    if (hex) return new THREE.Color(hex);
  }
  return fb;
}