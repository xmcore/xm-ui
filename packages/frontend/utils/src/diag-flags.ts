/**
 * 星码行空 · 请求链诊断（无需改业务代码、无需每次全量重打包 Tauri 即可在「已装包」上定位卡点）
 *
 * 在 Tauri/浏览器 DevTools 控制台执行一次后刷新：
 *   localStorage.setItem('xm_request_diag', '1'); location.reload()
 * 关闭：
 *   localStorage.removeItem('xm_request_diag'); location.reload()
 *
 * **正式生产包**（`import.meta.env.PROD === true`）：**永不开** 诊断（HUD/控制台与 `VITE_XM_REQUEST_DIAG` 无关），
 * 避免 `.env.线上` 等误带 `VITE_XM_REQUEST_DIAG=1` 时安装包仍刷绿字。排查网络仍可在开发环境用 `localStorage` 或 `VITE_XM_REQUEST_DIAG`（仅 `pnpm dev` / 非 PROD 构建）。
 *
 * 注意：部分 WebView/控制台**默认不显示** `console.info`；本模块同时 `console.log` + 屏上 HUD，
 * 若仍「控制台全空」请看窗口**右下角**绿字，或 `window.__XM_REQUEST_DIAG__`
 */
import { XM_Z_INDEX } from '@xmcore/tokens';
const HUD_MAX = 16
const hudLines: string[] = []
let _rejectionHooked = false

let _t0: number = 0

function t0() {
  if (typeof performance !== 'undefined' && performance.now) {
    if (!_t0) _t0 = performance.now()
    return `+${(performance.now() - _t0).toFixed(0)}ms`
  }
  return ''
}

function viteDiagEnabled(): boolean {
  try {
    const m = import.meta as { env?: { VITE_XM_REQUEST_DIAG?: string } }
    if (m?.env?.VITE_XM_REQUEST_DIAG === '1' || m?.env?.VITE_XM_REQUEST_DIAG === 'true') {
      return true
    }
  } catch {
    /* */
  }
  return false
}

export function isXmRequestDiagOn(): boolean {
  if (typeof window === 'undefined') return false
  try {
    if (import.meta.env.PROD) {
      return false
    }
  } catch {
    /* */
  }
  if (viteDiagEnabled()) {
    return true
  }
  try {
    if (localStorage.getItem('xm_request_diag') === '1') return true
  } catch {
    /* 隐私模式等 */
  }
  return false
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  queueMicrotask(() => {
    if (isXmRequestDiagOn()) return
    try {
      document.getElementById('xm-request-diag-hud')?.remove()
      const w = window as unknown as { __XM_REQUEST_DIAG__?: unknown }
      delete w.__XM_REQUEST_DIAG__
    } catch {
      /* */
    }
    try {
      hudLines.length = 0
    } catch {
      /* */
    }
  })
}

function installDiagRejectionLoggerOnce() {
  if (typeof window === 'undefined' || _rejectionHooked) return
  _rejectionHooked = true
  try {
    window.addEventListener('unhandledrejection', (e) => {
      if (!isXmRequestDiagOn()) return
      try {
        const r = (e as PromiseRejectionEvent).reason
        xmRequestDiagLog('!reject', 'unhandledrejection', r instanceof Error ? r.message : String(r))
      } catch {
        /* */
      }
    })
  } catch {
    /* */
  }
}

function pushDiagHudLine(scope: string, msg: string, extra: unknown) {
  const ex =
    extra !== undefined
      ? (typeof extra === 'object' ? JSON.stringify(extra).slice(0, 200) : String(extra))
      : ''
  const line = `${t0()} [${scope}] ${msg}${ex ? ` ${ex}` : ''}`
  hudLines.push(line)
  if (hudLines.length > HUD_MAX) hudLines.shift()
  if (typeof document === 'undefined' || !document.body) return
  let el = document.getElementById('xm-request-diag-hud')
  if (!el) {
    el = document.createElement('div')
    el.id = 'xm-request-diag-hud'
    el.setAttribute('role', 'status')
    el.setAttribute('aria-label', 'request diag')
    el.style.cssText = [
      'position:fixed',
      'right:4px',
      'bottom:4px',
      `z-index:${XM_Z_INDEX.diagRequestHud}`,
      'max-width:min(100vw,440px)',
      'max-height:38vh',
      'overflow:auto',
      'padding:6px 8px',
      'background:rgba(0,0,0,0.88)',
      'color:#86efac',
      'font:11px/1.35 ui-monospace,Consolas,monospace',
      'white-space:pre-wrap',
      'word-break:break-all',
      'box-shadow:0 4px 18px rgba(0,0,0,.4)',
      'pointer-events:none',
      'border-radius:6px',
      'border:1px solid rgba(34,197,94,0.35)',
    ].join(';')
    document.body.appendChild(el)
  }
  el.textContent = hudLines.join('\n')
  try {
    const w = window as unknown as { __XM_REQUEST_DIAG__?: { lines: string[]; at: number } }
    w.__XM_REQUEST_DIAG__ = { lines: [...hudLines], at: Date.now() }
  } catch {
    /* */
  }
}

/** 仅当开启 xm_request_diag 时打 log + 屏上 HUD；生产包控制台可能被过滤，HUD 不依赖 F12 级别 */
export function xmRequestDiagLog(scope: string, msg: string, extra?: unknown): void {
  if (!isXmRequestDiagOn()) return
  installDiagRejectionLoggerOnce()
  try {
    pushDiagHudLine(scope, msg, extra)
  } catch {
    /* */
  }
  try {
    const line = extra !== undefined ? [msg, extra] : [msg]
    console.log(`[xm-diag][${scope}]`, t0(), ...line)
    console.info(`[xm-diag][${scope}]`, t0(), ...line)
  } catch {
    /* */
  }
}

/** 在热点路径重置计时基准（如新一轮 loadMore） */
export function xmRequestDiagResetTimer(): void {
  _t0 = typeof performance !== 'undefined' && performance.now ? performance.now() : 0
}
