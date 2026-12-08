/** 将任意播放地址规范为 string，避免 url.includes 等非字符串崩溃 */
export function coerceVideoSrc(value: unknown): string {
  if (typeof value === 'string') return value.trim();
  if (value == null) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (typeof value === 'object') {
    const u = (value as { url?: unknown; href?: unknown; src?: unknown }).url
      ?? (value as { href?: unknown }).href
      ?? (value as { src?: unknown }).src;
    if (typeof u === 'string') return u.trim();
  }
  return '';
}