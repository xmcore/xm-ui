/**
 * Tauri 桌面端：在 WebView 内发起对公网 API 的 fetch。
 *
 * 说明（重要）：
 * - `@tauri-apps/plugin-http` 的 `Response` 在部分 WebView2 生产包上，对**同一请求**的 `arrayBuffer()` / 流式 `read`
 *   会长时间不结束（~120s 与读体总超时一致），而 **WebView 原生 `fetch` 的 Response 无此问题**。
 * - 开发环境对 **本机 Vite** 等已用原生 `fetch`（故本地快）；生产对 **https://xmcore.top** 等若仍用 plugin 则公网会慢/无数据。
 * - 在网关/加密已正确放行 `OPTIONS` 与 CORS 的前提下，对**白名单** HTTPS 主机**默认**用原生 `fetch`；
 *   若线上 CORS 未对齐，可设 `VITE_TAURI_XMCORE_USE_PLUGIN_HTTP=1` 回退到插件（会恢复读体侧风险，仅作权宜）。
 *
 * 供 `@xm/request`、@xm/crypto SessionManager 等共用，避免握手与业务走两套不同栈。
 */

import { isXmRequestDiagOn, xmRequestDiagLog } from './diag-flags';
type FetchFn = typeof fetch

let _pluginHttpFetchPromise: Promise<FetchFn> | null = null
let _loggedPluginHttp = false

/** 与 @xm/brand isTauriRuntime 语义对齐（此处不 import brand，避免 utils→brand 环） */
export function isTauriLikeRuntime(): boolean {
  if (typeof window === 'undefined') return false
  const origin = window.location?.origin || ''
  const proto = window.location?.protocol || ''
  const win = window as any
  return (
    origin.includes('tauri.localhost') ||
    proto === 'tauri:' ||
    typeof win.__TAURI_IPC__ === 'function' ||
    typeof win.__tauri_ipc === 'function' ||
    typeof win.__TAURI_INTERNALS__?.invoke === 'function' ||
    typeof win.__TAURI_INTERNALS__?.ipc === 'function' ||
    (typeof win.__TAURI__ === 'object' && win.__TAURI__ !== null && typeof win.__TAURI__?.invoke === 'function')
  )
}

/** 是否为本机 Vite / 本地 HTTP 回环（与 document.origin 是否为 tauri.localhost 无关） */
function isHttpLoopbackUrl(u: URL): boolean {
  if (u.protocol !== 'http:') return false
  const h = u.hostname.toLowerCase()
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || h === '::1'
}

/**
 * 开发环境 Vite 注入的 `VITE_TAURI_DEV_VITE_ORIGIN`（可为 `http://localhost:port` 或局域网 `http://192.168.x.x:port`）。
 * 与回环一致：只要业务 URL 与该 origin 相同，Tauri 下也用原生 fetch，避免与 localhost 的 IPC 读体问题。
 */
function isDevInjectedViteOriginUrl(requestUrl: string, meta: any): boolean {
  try {
    const raw = String(meta?.VITE_TAURI_DEV_VITE_ORIGIN || '').trim()
    if (!raw) return false
    const base = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`
    const u = new URL(requestUrl)
    const v = new URL(base.replace(/\/$/, ''))
    return u.protocol === 'http:' && u.origin === v.origin
  } catch {
    return false
  }
}

function isViteDevelopmentEnv(meta: any): boolean {
  if (meta?.DEV === true) return true
  try {
    const mode =
      typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.MODE : undefined
    if (mode === undefined) return false
    return mode !== 'production'
  } catch {
    return false
  }
}

function isMacOS(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent || ''
  const platform = (navigator as any).userAgentData?.platform || navigator.platform || ''
  return /Macintosh|MacIntel|MacPPC|Mac68K|macOS/i.test(ua) || /Mac/i.test(platform)
}

/**
 * 生产/预发：对声明为「公网星码主域 + 可扩展白名单」的 **HTTPS** 请求在 Tauri 下使用 **WebView 原生 fetch**。
 * 返回 false 时继续走 `plugin-http`（或其它上游逻辑）。
 */
function shouldTauriUseWindowFetchForHttpsUrl(requestUrl: string): boolean {
  // macOS WKWebView 下原生 fetch 存在 cross-origin 及 Origin: null 限制，
  // 且 WKWebView 不存在 Windows WebView2 的 Response stream/arrayBuffer 读体挂起问题。
  // 因此 macOS 桌面端走 @tauri-apps/plugin-http 原生通道。
  if (isMacOS()) {
    return false
  }
  try {
    const meta: any = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : null
    if (meta?.VITE_TAURI_XMCORE_USE_PLUGIN_HTTP === '1') {
      return false
    }
  } catch {
    /* */
  }
  let u: URL
  try {
    u = new URL(requestUrl)
  } catch {
    return false
  }
  if (u.protocol !== 'https:') return false
  const h = u.hostname.toLowerCase()
  if (h === 'xmcore.top' || h.endsWith('.xmcore.top')) {
    return true
  }
  const extra = String(
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_TAURI_WINDOW_FETCH_HTTPS_HOSTS) || '',
  )
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
  for (const d of extra) {
    if (d && (h === d || h.endsWith(`.${d}`))) {
      return true
    }
  }
  return false
}

async function getPluginHttpFetchImpl(): Promise<FetchFn> {
  if (isXmRequestDiagOn()) {
    xmRequestDiagLog('tauri-fetch', '开始 dynamic import @tauri-apps/plugin-http')
  }
  try {
    const mod: any = await import('@tauri-apps/plugin-http')
    if (isXmRequestDiagOn()) {
      xmRequestDiagLog('tauri-fetch', 'plugin-http 模块已 load', { hasFetch: !!mod?.fetch })
    }
    if (mod?.fetch) {
      if (!_loggedPluginHttp && typeof console !== 'undefined' && console.info) {
        _loggedPluginHttp = true
        console.info('[xm/utils] Tauri：使用 @tauri-apps/plugin-http（非 xmcore 白名单 HTTPS 时）')
      }
      return mod.fetch as FetchFn
    }
  } catch (e) {
    if (isXmRequestDiagOn()) {
      xmRequestDiagLog('tauri-fetch', 'plugin-http import 失败，回退 window.fetch', e)
    }
  }
  return globalThis.fetch.bind(globalThis)
}

function getPluginHttpFetch(): Promise<FetchFn> {
  if (!_pluginHttpFetchPromise) {
    _pluginHttpFetchPromise = getPluginHttpFetchImpl()
  }
  return _pluginHttpFetchPromise
}

/**
 * 返回用于 HTTP(S) 请求的 fetch 实现（按**本次 URL** 选择，不混用错误的全局单例）。
 *
 * @param requestUrl 开发环境下若指向 **http://localhost / 127.0.0.1 / ::1**（本机 Vite），或与
 *   `VITE_TAURI_DEV_VITE_ORIGIN` 同源，或 **https://xmcore.top 等**白名单，则
 *   使用 **WebView 原生 `fetch`**，避免 `plugin-http` 读体在部分环境下挂起。
 *   其馀 HTTPS 仍走 `@tauri-apps/plugin-http`（不触发浏览器 CORS）。
 */
export async function getTauriCapableFetch(requestUrl?: string): Promise<FetchFn> {
  if (isXmRequestDiagOn()) {
    xmRequestDiagLog('tauri-fetch', 'getTauriCapableFetch 入口', { requestUrl: requestUrl ?? '' })
  }
  if (!isTauriLikeRuntime()) {
    if (isXmRequestDiagOn()) {
      xmRequestDiagLog('tauri-fetch', '非 Tauri，返回 window.fetch')
    }
    return globalThis.fetch.bind(globalThis)
  }
  if (requestUrl && shouldTauriUseWindowFetchForHttpsUrl(requestUrl)) {
    if (isXmRequestDiagOn()) {
      xmRequestDiagLog('tauri-fetch', '对 xmcore(等) 使用 WebView 原生 fetch(绕开 plugin-http 读体问题)', {
        requestUrl: requestUrl.slice(0, 200),
      })
    }
    return globalThis.fetch.bind(globalThis)
  }
  try {
    const meta: any = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : null
    if (requestUrl) {
      const u = new URL(requestUrl)
      if (isHttpLoopbackUrl(u) || (isViteDevelopmentEnv(meta) && isDevInjectedViteOriginUrl(requestUrl, meta))) {
        if (isXmRequestDiagOn()) {
          xmRequestDiagLog('tauri-fetch', '本机/开发同源，使用 window.fetch', { requestUrl: requestUrl.slice(0, 200) })
        }
        return globalThis.fetch.bind(globalThis)
      }
    }
  } catch {
    /* requestUrl 非法则继续 */
  }
  if (isXmRequestDiagOn()) {
    xmRequestDiagLog('tauri-fetch', '回退为 plugin-http fetch')
  }
  return getPluginHttpFetch()
}
