/**
 * Android 原生权限桥接与流媒体直连 URL 构造（全生态通用）
 * 需配合 MainActivity.kt 中的 __XM_ANDROID_BRIDGE__ 使用
 */
import { invoke } from '@tauri-apps/api/core'
import { isAndroid, isTauri } from './environment'

export interface XmAndroidBridge {
  hasMediaPermission?: () => boolean
  requestMediaPermissions?: () => void
  openAppSettings?: () => void
  readSharedSsoJson?: () => string
  writeSharedSsoJson?: (json: string) => void
}

export function getAndroidBridge(): XmAndroidBridge | undefined {
  if (typeof window === 'undefined') return undefined
  return (window as unknown as { __XM_ANDROID_BRIDGE__?: XmAndroidBridge }).__XM_ANDROID_BRIDGE__
}

export async function hasAndroidMediaPermission(): Promise<boolean> {
  if (!isTauri() || !isAndroid()) return true
  try {
    const bridge = getAndroidBridge()
    if (typeof bridge?.hasMediaPermission === 'function') {
      return Boolean(bridge.hasMediaPermission())
    }
    return await invoke<boolean>('check_media_permission')
  } catch {
    return false
  }
}

export async function requestAndroidMediaPermission(): Promise<boolean> {
  if (!isTauri() || !isAndroid()) return true
  try {
    const bridge = getAndroidBridge()
    if (typeof bridge?.requestMediaPermissions === 'function') {
      bridge.requestMediaPermissions()
      return await hasAndroidMediaPermission()
    }
    return await invoke<boolean>('request_media_permission')
  } catch {
    return false
  }
}

export async function openAndroidAppSettings(): Promise<void> {
  if (!isTauri() || !isAndroid()) return
  try {
    const bridge = getAndroidBridge()
    if (typeof bridge?.openAppSettings === 'function') {
      bridge.openAppSettings()
      return
    }
    await invoke('open_media_permission_settings')
  } catch { /* ignore */ }
}

export function onAndroidPermissionResult(cb: (granted: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {}
  const handler = (e: Event) => {
    const detail = (e as CustomEvent<{ granted?: boolean }>).detail
    cb(Boolean(detail?.granted))
  }
  window.addEventListener('xm-android-permission-result', handler)
  return () => window.removeEventListener('xm-android-permission-result', handler)
}

/** 读取同签名 Android 应用共享的 SSO JSON */
export function readAndroidSharedSso(): string | null {
  if (!isTauri() || !isAndroid()) return null
  try {
    const raw = getAndroidBridge()?.readSharedSsoJson?.()
    return raw && raw.trim() ? raw : null
  } catch {
    return null
  }
}

/** 写入当前账号快照至同签名 Android 应用共享保险箱 */
export function writeAndroidSharedSso(json: string): void {
  if (!isTauri() || !isAndroid()) return
  try {
    getAndroidBridge()?.writeSharedSsoJson?.(json)
  } catch { /* ignore */ }
}

let cachedTauriStreamPort = 0
let inflightStreamPortPromise: Promise<number> | null = null
const streamPortListeners = new Set<(port: number) => void>()

/** 获取当前已缓存的本地流服务端口（0 表示尚未就绪） */
export function getCachedTauriStreamPort(): number {
  return cachedTauriStreamPort
}

/** 主动注入/更新全局本地流服务端口，并通知订阅方 */
export function setTauriStreamPort(port: number): void {
  if (!Number.isFinite(port) || port <= 0) return
  if (cachedTauriStreamPort === port) return
  cachedTauriStreamPort = port
  for (const cb of streamPortListeners) {
    try { cb(port) } catch { /* ignore */ }
  }
}

/** 订阅本地流服务端口就绪事件，返回取消订阅函数 */
export function subscribeTauriStreamPort(cb: (port: number) => void): () => void {
  streamPortListeners.add(cb)
  return () => {
    streamPortListeners.delete(cb)
  }
}

/**
 * 并发去重探测本地媒体流微服务端口（依次尝试 xm-core 全局命令与产品命令）
 */
export async function ensureTauriStreamPort(): Promise<number> {
  if (!isTauri()) return 0
  if (cachedTauriStreamPort > 0) return cachedTauriStreamPort
  if (inflightStreamPortPromise) return inflightStreamPortPromise

  inflightStreamPortPromise = (async () => {
    for (const cmd of ['xm_get_stream_server_port', 'get_stream_server_port']) {
      try {
        const port = await invoke<number>(cmd)
        if (typeof port === 'number' && port > 0) {
          setTauriStreamPort(port)
          return port
        }
      } catch {
        // 命令未注册或尚未初始化时继续尝试备选命令
      }
    }
    return cachedTauriStreamPort
  })().finally(() => {
    inflightStreamPortPromise = null
  })

  return inflightStreamPortPromise
}

/**
 * 构造 Tauri 本地流媒体播放 URL：
 * - Android 直连本地 HTTP 流服务 `127.0.0.1:<port>/stream`，绕过 WebView 自定义协议 307 重定向限制
 * - 桌面端走 `http://stream.localhost/...` 自定义协议
 */
export function buildTauriStreamUrl(
  path: string,
  port: number,
  seek?: number,
  bustCache?: boolean,
): string {
  const hasSeek = typeof seek === 'number' && seek > 0.05
  if (isAndroid()) {
    if (port <= 0) return ''
    const params = [`path=${encodeURIComponent(path)}`]
    if (hasSeek) params.push(`seek=${seek!.toFixed(2)}`)
    if (bustCache) params.push(`t=${Date.now()}`)
    return `http://127.0.0.1:${port}/stream?${params.join('&')}`
  }
  const q: string[] = []
  if (hasSeek) q.push(`seek=${seek!.toFixed(2)}`)
  if (bustCache) q.push(`t=${Date.now()}`)
  return `http://stream.localhost/${encodeURIComponent(path)}${q.length ? `?${q.join('&')}` : ''}`
}

const DIRECT_MEDIA_SCHEME_RE = /^(https?:|data:|blob:|asset:|stream:|xmstream:|content:|web-fs:)/i

/**
 * 智能解析跨端媒体播放 / 预览 URL（一套代码全平台生效）：
 * - 已是网络/协议直链的直接透传
 * - Android 端自动走 `127.0.0.1:<port>/stream`，若端口尚未就绪返回 '' 并触发后台探测
 * - 桌面端走 `http://stream.localhost/...`
 */
export function resolveTauriStreamUrl(
  path: string,
  options?: { seek?: number; bustCache?: boolean },
): string {
  if (!path) return ''
  if (DIRECT_MEDIA_SCHEME_RE.test(path)) return path
  if (!isTauri()) return path
  if (isAndroid() && cachedTauriStreamPort <= 0) {
    void ensureTauriStreamPort()
    return ''
  }
  return buildTauriStreamUrl(path, cachedTauriStreamPort, options?.seek, options?.bustCache)
}

/**
 * 异步解析跨端媒体 URL（确保 Android 端流端口就绪后再返回）
 */
export async function resolveTauriStreamUrlAsync(
  path: string,
  options?: { seek?: number; bustCache?: boolean },
): Promise<string> {
  if (!path) return ''
  if (DIRECT_MEDIA_SCHEME_RE.test(path)) return path
  if (!isTauri()) return path
  if (isAndroid() && cachedTauriStreamPort <= 0) {
    await ensureTauriStreamPort()
  }
  return buildTauriStreamUrl(path, cachedTauriStreamPort, options?.seek, options?.bustCache)
}
