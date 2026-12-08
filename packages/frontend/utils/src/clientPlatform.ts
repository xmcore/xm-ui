/**
 * 轻量 UA 归类（供 xmcore-user 等不依赖 @xm/eco 的产物）
 */
export function clientPlatformLabelFromUa(ua: string | null | undefined): string {
  const s = (ua || '').toLowerCase()
  if (!s) return '未知'
  if (/android|harmony/.test(s)) return 'Android'
  if (/iphone|ipad|ios/.test(s)) return 'iOS'
  if (/windows|win32/.test(s)) return 'Windows'
  if (/mozilla|chrome|safari|firefox|edg/.test(s)) return 'Web'
  return '未知'
}