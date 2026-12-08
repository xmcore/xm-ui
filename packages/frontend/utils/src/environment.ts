/**
 * ═══════════════════════════════════════
 * 星码行空通用运行时环境检测工具
 * ═══════════════════════════════════════
 */

/** 是否在 Tauri 桌面端 */
export function isTauri(): boolean {
  if (typeof window === 'undefined') return false
  const origin = window.location?.origin || ''
  const proto = window.location?.protocol || ''
  const search = window.location?.search || ''

  // 1. 协议与 Origin 判定（生产打包环境）
  if (proto === 'tauri:' || origin.includes('tauri.localhost') || origin.endsWith('.localhost')) {
    return true
  }

  // 2. 显式桌面参数（开发环境 URL 参数）
  if (search.includes('desktop=1')) {
    return true
  }

  // 3. Tauri 原生探针（必须具备真实通信通道，排除仅带空 plugins 占位的 Web 浏览器环境）
  const win = window as any
  if (
    typeof win.__TAURI_INTERNALS__?.invoke === 'function' ||
    typeof win.__TAURI_INTERNALS__?.ipc === 'function' ||
    typeof win.__TAURI_IPC__ === 'function' ||
    typeof win.__tauri_ipc === 'function' ||
    (typeof win.__TAURI__ === 'object' && win.__TAURI__ !== null && (typeof win.__TAURI__?.invoke === 'function' || typeof win.__TAURI__?.core?.invoke === 'function'))
  ) {
    return true
  }

  // 4. Windows WebView2 原生宿主探针（普通 Chrome/Edge 浏览器绝对无此对象）
  if (typeof (window as any).chrome?.webview?.postMessage === 'function') {
    return true
  }

  return false
}

/** 
 * 是否在 Pywebview 桌面端
 * @deprecated 历史 Python/Pywebview 架构已全面淘汰，统一收敛为 Tauri，此函数恒返回 false
 */
export function isPywebview(): boolean {
  return false
}

/** 是否在浏览器环境 */
export function isBrowser(): boolean {
  return typeof window !== 'undefined'
}

/** 是否为生产环境 */
export function isProd(): boolean {
  try {
    return import.meta.env.PROD === true
  } catch {
    return false
  }
}

/**
 * 严格判断当前是否为真实移动端设备（手机/平板设备）
 * 结合 UserAgent 特征与移动端硬件能力精准识别，杜绝 Windows/Mac 等桌面端触屏笔记本被误判。
 */
export function isTrueMobile(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  
  // 🛡️ 严格排除桌面操作系统（Windows 触屏本、Surface、Mac 电脑、标准 Linux 桌面）
  if (/Windows NT/i.test(ua)) return false;

  // 典型移动端 User-Agent（Android、iPhone、iPod 等）
  const isMobileUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
  if (isMobileUA) return true;

  // 识别 iPadOS（iPadOS 13+ 的 Safari 默认发送与 Mac 相同的 UA，但具备触控能力且无 Windows 标识）
  const isIPad = /iPad/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints > 1 || 'ontouchstart' in window));
  if (isIPad) return true;

  return false;
}

/** 判断是否为 Android 环境 */
export function isAndroid(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Android/i.test(ua);
}

/** 判断是否为 iOS / iPadOS 环境 */
export function isIOS(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /iPhone|iPod/i.test(ua) || (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && (navigator.maxTouchPoints > 1 || 'ontouchstart' in window)));
}

export type DevicePlatform = 'windows' | 'macos' | 'android' | 'ios' | 'linux' | 'unknown'

/** 检测当前设备平台（支持 Web/Tauri/移动端） */
export function getDevicePlatform(): DevicePlatform {
  if (typeof window === 'undefined') return 'unknown';
  const ua = navigator.userAgent || '';
  if (isAndroid()) return 'android';
  if (isIOS()) return 'ios';
  if (/Windows/i.test(ua)) return 'windows';
  if (/Macintosh|Mac OS X/i.test(ua)) return 'macos';
  if (/Linux/i.test(ua)) return 'linux';
  return 'unknown';
}
