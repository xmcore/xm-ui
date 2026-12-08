/**
 * secureWs.ts — 全生态安全 WebSocket 零件（WSS 推导 + Bearer 协议头）
 * 沉在 @xmcore/utils，供 @xm/eco / @xm/auth-core / 业务仓复用；禁止各处复制。
 */

/** JWT/Ticket → Sec-WebSocket-Protocol: xm-bearer.<base64url> */
export function encodeWsBearer(token: string): string {
  const bytes = new TextEncoder().encode(token)
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]!)
  const b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `xm-bearer.${b64}`
}

/**
 * 由 HTTP API 基址推导 WS/WSS 源。
 * - https → wss；http → ws
 * - 相对路径（/api/...）跟随当前页协议与 host
 */
export function resolveSecureWsUrl(httpBase: string, path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  const base = (httpBase || '').replace(/\/+$/, '')

  if (base.startsWith('https://')) {
    return `wss://${base.slice('https://'.length)}${p}`
  }
  if (base.startsWith('http://')) {
    return `ws://${base.slice('http://'.length)}${p}`
  }
  if (base.startsWith('/')) {
    if (typeof window === 'undefined') {
      return `ws://127.0.0.1${base}${p}`
    }
    const isHttps = window.location.protocol === 'https:'
    const proto = isHttps ? 'wss://' : 'ws://'
    return `${proto}${window.location.host}${base}${p}`
  }
  if (base.includes('://')) {
    return `${base.replace(/^http/, 'ws')}${p}`
  }
  const isHttps =
    typeof window !== 'undefined' && window.location.protocol === 'https:'
  return `${isHttps ? 'wss' : 'ws'}://${base}${p}`
}

export interface SecureChannelOptions {
  url: string
  ticket?: string
  onMessage?: (data: string) => void
  onOpen?: () => void
  onClose?: (ev: CloseEvent) => void
  onError?: (ev: Event) => void
}

/** 开箱即用安全通道：可选 bearer 协议头 */
export function openSecureChannel(opts: SecureChannelOptions): WebSocket {
  const protocols = opts.ticket ? [encodeWsBearer(opts.ticket)] : undefined
  const ws = protocols ? new WebSocket(opts.url, protocols) : new WebSocket(opts.url)
  if (opts.onOpen) ws.onopen = () => opts.onOpen!()
  if (opts.onMessage) {
    ws.onmessage = (e) => {
      if (typeof e.data === 'string') opts.onMessage!(e.data)
    }
  }
  if (opts.onClose) ws.onclose = (ev) => opts.onClose!(ev)
  if (opts.onError) ws.onerror = (ev) => opts.onError!(ev)
  return ws
}
