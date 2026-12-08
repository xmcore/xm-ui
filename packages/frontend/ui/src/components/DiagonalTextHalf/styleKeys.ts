/**
 * 行内样式键名归一化（纯函数 · 无 DOM 依赖）
 *
 * Solid 2.0 的 style 对象逐项走 `style.setProperty(key, value)`，只认短横线键名；
 * `fontSize`、`WebkitTextStrokeWidth` 这类驼峰键会被浏览器静默丢弃。
 * 「白字黑描边」历史上不显示，正是描边与字号全写成了驼峰键。
 */

/** `fontSize` → `font-size`，`WebkitTextStrokeWidth` → `-webkit-text-stroke-width`，`--x` 原样保留 */
export function toCssPropertyName(key: string): string {
  if (key.startsWith('--') || key.includes('-')) return key;
  const kebab = key.replace(/[A-Z]/g, (ch) => `-${ch.toLowerCase()}`);
  return /^(webkit|moz|ms|o)-/.test(kebab) ? `-${kebab}` : kebab;
}

/** 把任意写法的样式对象转成 `setProperty` 能生效的短横线键；空值剔除，数字转字符串 */
export function normalizeStyleKeys(
  style: Record<string, unknown> | undefined | null,
): Record<string, string> {
  const out: Record<string, string> = {};
  if (!style) return out;
  for (const key of Object.keys(style)) {
    const value = style[key];
    if (value === undefined || value === null || value === '') continue;
    out[toCssPropertyName(key)] = String(value);
  }
  return out;
}
