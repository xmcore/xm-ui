/**
 * @xmcore/utils — XM纯函数工具库
 *
 * 所有函数无副作用、无 DOM 依赖，可在任何端使用。
 */

// ═══════════════════════════════════════
// 日期工具
// ═══════════════════════════════════════

/** 格式化日期为 YYYY-MM-DD */
export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toISOString().split('T')[0]
}

/** 格式化为本地时间 */
export function formatDateTime(date: Date | string, locale = 'zh-CN'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).format(d)
}

/** 相对时间（3分钟前、2天前） */
export function timeAgo(date: Date | string, locale = 'zh-CN'): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const diff = Date.now() - d.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  if (days > 0) return rtf.format(-days, 'day')
  if (hours > 0) return rtf.format(-hours, 'hour')
  if (minutes > 0) return rtf.format(-minutes, 'minute')
  return rtf.format(-seconds, 'second')
}

// ═══════════════════════════════════════
// 脱敏工具
// ═══════════════════════════════════════

/** 手机号脱敏：138****1234 */
export function maskPhone(phone: string): string {
  if (!phone || phone.length < 7) return phone
  return phone.slice(0, 3) + '****' + phone.slice(-4)
}

/** 邮箱脱敏：z***n@gmail.com */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!domain || local.length < 2) return email
  return local[0] + '***' + local.slice(-1) + '@' + domain
}

/** Token 脱敏：eyJh...wxyz */
export function maskToken(token: string): string {
  if (!token || token.length < 10) return '***'
  return token.slice(0, 4) + '...' + token.slice(-4)
}

// ═══════════════════════════════════════
// 校验工具
// ═══════════════════════════════════════

/** 校验手机号（中国大陆） */
export function isPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone)
}

export { normalizeCnMobileInput } from './phone'

/** 校验邮箱 */
export function isEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

/** 校验密码强度（≥8位，含大小写字母和数字） */
export function isStrongPassword(password: string): boolean {
  return password.length >= 8
    && /[A-Z]/.test(password)
    && /[a-z]/.test(password)
    && /\d/.test(password)
}

// ═══════════════════════════════════════
// 字符串工具
// ═══════════════════════════════════════

/** 截断文本并加省略号 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}

/** 生成随机 ID */
export function randomId(length = 8): string {
  return Math.random().toString(36).slice(2, 2 + length)
}

/** 首字母大写 */
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

// ═══════════════════════════════════════
// 数字工具
// ═══════════════════════════════════════

/** 格式化文件大小 */
export function formatFileSize(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024
    i++
  }
  return `${size.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

/** 格式化数字（千分位） */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat().format(num)
}

// ═══════════════════════════════════════
// 防抖节流
// ═══════════════════════════════════════

/** 防抖 */
export function debounce<T extends (...args: any[]) => any>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>
  return ((...args: any[]) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), ms)
  }) as T
}

/** 节流 */
export function throttle<T extends (...args: any[]) => any>(fn: T, ms: number): T {
  let last = 0
  return ((...args: any[]) => {
    const now = Date.now()
    if (now - last >= ms) {
      last = now
      fn(...args)
    }
  }) as T
}

// ═══════════════════════════════════════
// 环境与平台检测（收束至 ./environment.ts）
// ═══════════════════════════════════════
export * from './environment'
export * from './useMobile'

export { getTauriCapableFetch, isTauriLikeRuntime } from './tauri-fetch'
export { isXmRequestDiagOn, xmRequestDiagLog, xmRequestDiagResetTimer } from './diag-flags'
export { registerHotkey, type HotkeyBinding } from './hotkey.ts'

/** 解析静态资源 URL（自适应 Vite base 路径） */
export function resolveAssetUrl(path: string): string {
  if (!path) return ''
  // If it's already an external URL (http/https/blob/asset/tauri/data/etc.), return as-is
  if (/^(https?:|blob:|asset:|tauri:|data:|\/\/)/i.test(path)) {
    return path
  }
  
  let base = '/'
  try {
    base = import.meta.env.BASE_URL || '/'
  } catch {}
  
  // Clean up duplicate slashes and ensure base is prefixed
  const cleanPath = path.startsWith('/') ? path.slice(1) : path
  const cleanBase = base.endsWith('/') ? base : `${base}/`
  
  return `${cleanBase}${cleanPath}`
}

/** 安全规范化媒体与图片资源链接（自动升级 HTTPS、防空值防御、避免 WebView CSP 阻断） */
export function normalizeSafeMediaUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string') return undefined
  const trimmed = url.trim()
  if (!trimmed || trimmed === 'undefined' || trimmed === 'null' || trimmed === 'NO_COVER' || trimmed === 'PENDING') {
    return undefined
  }
  // 如果是普通公网 http 资源，自动平滑升级为 https，避免移动端 WebView 报 Mixed Content 或 CSP 阻断
  if (/^http:\/\/(?!(localhost|127\.0\.0\.1|192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.))/i.test(trimmed)) {
    return resolveAssetUrl(trimmed.replace(/^http:\/\//i, 'https://'))
  }
  return resolveAssetUrl(trimmed)
}

/** 安全阻止事件默认行为（防 Passive 监听器抛错与不可取消事件报错） */
export function safePreventDefault(e?: Event | null): boolean {
  if (!e || typeof e.preventDefault !== 'function') return false
  if (e.cancelable && !e.defaultPrevented) {
    try {
      e.preventDefault()
      return true
    } catch (_) {
      return false
    }
  }
  return false
}

export { QRCode, toCanvas, toDataURL, type QrCodeOptions, type QrCodeColorOptions } from './qrcode'

export { domToCanvas, html2canvas, type DomToCanvasOptions } from './domToCanvas'

export {
  sha256,
  getDeviceHwid,
  computeLicenseSignature,
  verifyLicenseSignature,
} from './deviceHwid'

export { PRESET_AVATAR_URLS, getPresetAvatar, getSelfHostedAvatarApiUrl, generateSelfHostedAvatarSvg } from './avatar'
export {
  generateFunnyNickname,
  generateDigitalIdentity,
  FUNNY_PREFIXES,
  FUNNY_ROLES,
  FUNNY_SUFFIXES,
} from './nickname'

export {
  extractVideoThumbnail,
  getCachedVideoThumbnail,
  type VideoThumbnailOptions,
} from './videoThumbnail'

export { probeFastestSources, type ProbeCandidate, type ProbeResult, type ProbeOptions } from './network/multiSourceProber'
export { getCharInitial, getPinyinInitials, matchPinyin } from './pinyinMatch'
export { useScreenOrientation, type ScreenOrientationState, type ScreenOrientationType } from './useOrientation'

export * from './equality'

/** 跨端与浏览器兼容的剪贴板复制方法 (无依赖高鲁棒) */
export async function copyTextToClipboard(text: string): Promise<boolean> {
  const { writeSystemClipboardText } = await import('./clipboard')
  return writeSystemClipboardText(text)
}

/** 兼容别名 */
export const copyText = copyTextToClipboard;

export {
  sanitizeFileName,
  formatMediaFileName,
  type FormatMediaFileNameOptions,
} from './filename'

export * from './docShareLink'
export {
  encodeWsBearer,
  resolveSecureWsUrl,
  openSecureChannel,
  type SecureChannelOptions,
} from './secureWs'

export * from './humanCode'
export * from './runtimeMedia'
export { clientPlatformLabelFromUa } from './clientPlatform'
export {
  readSystemClipboardText,
  writeSystemClipboardText,
  readSystemClipboardImageBlob,
  writeSystemClipboardImageBlob,
  writeSystemClipboardHtml,
  dispatchClipboardNotice,
} from './clipboard'

export {
  subscribePlaybackVisualTick,
  setPlaybackVisualBudgetBoost,
  type PlaybackVisualTickHandler,
} from './playbackVisualBudget'

export {
  FILE_HELPER_WXID,
  FILE_HELPER_NAME,
  XM_BOT4_LOCAL_API,
  buildWechatChatMessagesPath,
  collectMessageTexts,
  type WechatChatMessagesQuery,
} from './wechatChatMessages'

export { cleanLrc, parseLrc, extractDurationFromLrc, type LyricLine } from './lrc'
export { isLocalFilePath, checkPathsExist, checkPathExists } from './pathExists'
export * from './splashQuotes'
export * from './extraExports'
