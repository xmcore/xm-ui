/** 仅允许 http(s) 网页地址，杜绝 javascript:/data:/file: 注入 */
export function normalizeHttpUrl(raw?: string): string | null {
  if (!raw || typeof raw !== 'string') return null;
  let s = raw.trim();
  if (!s) return null;
  // 常见聊天省略协议的 www. 链接
  if (/^www\./i.test(s)) s = `https://${s}`;
  let parsed: URL;
  try {
    parsed = new URL(s);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  return parsed.href;
}

/** 从网址推导预览标题（优先 hostname） */
export function webpagePreviewTitle(url: string, fallback = '网页预览'): string {
  try {
    return new URL(url).hostname || fallback;
  } catch {
    return fallback;
  }
}
