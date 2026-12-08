/** 播放器画面亮度记忆（左缘手势 / 宿主回写）；与 CSS filter brightness 对齐 */
export const PLAYBACK_BRIGHTNESS_STORAGE_KEY = 'xm_ecosystem_playback_brightness';

const MIN = 0.25;
const MAX = 1.5;
const DEFAULT = 1;

export function clampPlaybackBrightness(v: number): number {
  if (!Number.isFinite(v)) return DEFAULT;
  return Math.min(MAX, Math.max(MIN, v));
}

export function loadPlaybackBrightness(): number {
  if (typeof localStorage === 'undefined') return DEFAULT;
  try {
    const raw = localStorage.getItem(PLAYBACK_BRIGHTNESS_STORAGE_KEY);
    if (raw == null) return DEFAULT;
    return clampPlaybackBrightness(Number.parseFloat(raw));
  } catch {
    return DEFAULT;
  }
}

export function savePlaybackBrightness(v: number): number {
  const next = clampPlaybackBrightness(v);
  try {
    localStorage.setItem(PLAYBACK_BRIGHTNESS_STORAGE_KEY, String(next));
  } catch {
    /* ignore */
  }
  return next;
}

export function mergeVideoBrightnessFilter(
  baseStyle: Record<string, string | number> | undefined,
  brightness: number,
): Record<string, string | number> {
  const b = clampPlaybackBrightness(brightness);
  const style = { ...(baseStyle || {}) };
  const prev = typeof style.filter === 'string' ? style.filter : '';
  const withoutBright = prev
    .replace(/\s*brightness\([^)]*\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  const brightPart = Math.abs(b - 1) < 0.02 ? '' : `brightness(${b.toFixed(3)})`;
  const filter = [withoutBright, brightPart].filter(Boolean).join(' ').trim();
  if (filter) style.filter = filter;
  else delete style.filter;
  return style;
}