/**
 * 系统剪贴板 — 桌面 Tauri / PyWebView 原生优先，Web 降级 navigator（可能触发浏览器授权）
 */

import { isTauri } from './environment'

type PyClipboardApi = {
  clipboard_read_text?: () => Promise<unknown>
  clipboard_write_text?: (text: string) => Promise<unknown>
}

function pyClipboardApi(): PyClipboardApi | null {
  if (typeof window === 'undefined') return null
  const api = (window as unknown as { pywebview?: { api?: PyClipboardApi } }).pywebview?.api
  if (!api) return null
  const hasRead = typeof api.clipboard_read_text === 'function'
  const hasWrite = typeof api.clipboard_write_text === 'function'
  if (!hasRead && !hasWrite) return null
  return api
}

async function tryTauriClipboardRead(): Promise<string | undefined> {
  if (!isTauri()) return undefined
  try {
    const { invoke } = await import('@tauri-apps/api/core')
    return await invoke<string>('clipboard_read_text_cmd')
  } catch {
    return undefined
  }
}

async function tryTauriClipboardWrite(text: string): Promise<boolean> {
  if (!isTauri()) return false
  try {
    const { invoke } = await import('@tauri-apps/api/core')
    await invoke('clipboard_write_text_cmd', { text })
    return true
  } catch {
    return false
  }
}

export function dispatchClipboardNotice(title: string, message: string) {
  if (typeof window === 'undefined') return
  window.dispatchEvent(
    new CustomEvent('xm_copy_paste_notice', {
      detail: { title, message },
    }),
  )
}

/** 写入剪贴板（Tauri / PyWebView → Web API → execCommand） */
export async function writeSystemClipboardText(text: string): Promise<boolean> {
  if (!text) return false

  if (await tryTauriClipboardWrite(text)) return true

  const py = pyClipboardApi()
  if (py?.clipboard_write_text) {
    try {
      const ok = await py.clipboard_write_text(text)
      if (ok !== false) return true
    } catch {
      /* Web 降级 */
    }
  }

  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* execCommand 降级 */
  }

  try {
    if (typeof document !== 'undefined') {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      ta.style.pointerEvents = 'none'
      document.body.appendChild(ta)
      ta.select()
      const success = document.execCommand('copy')
      document.body.removeChild(ta)
      return success
    }
  } catch {
    /* ignore */
  }
  return false
}

/** 读取剪贴板纯文本（Tauri / PyWebView → Web Clipboard API） */
export async function readSystemClipboardText(): Promise<string> {
  const tauriText = await tryTauriClipboardRead()
  if (tauriText !== undefined) return String(tauriText)

  const py = pyClipboardApi()
  if (py?.clipboard_read_text) {
    try {
      const raw = await py.clipboard_read_text()
      if (raw != null) return String(raw)
    } catch {
      /* Web 降级 */
    }
  }
  if (typeof navigator !== 'undefined' && navigator.clipboard?.readText) {
    return navigator.clipboard.readText()
  }
  throw new Error('CLIPBOARD_UNAVAILABLE')
}

/** 将图片 Blob 写入剪贴板（Web ClipboardItem）。桌面端位图请先走产品已有的 Tauri 图片命令。 */
export async function writeSystemClipboardImageBlob(blob: Blob): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.write &&
      typeof ClipboardItem !== 'undefined'
    ) {
      const type = blob.type || 'image/png'
      await navigator.clipboard.write([new ClipboardItem({ [type]: blob })])
      return true
    }
  } catch {
    /* 调用方决定是否降级 */
  }
  return false
}

/** 读取剪贴板中的第一张图片。没有图片时返回 null；环境不支持时抛出。 */
export async function readSystemClipboardImageBlob(): Promise<Blob | null> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.read) {
    throw new Error('CLIPBOARD_UNAVAILABLE')
  }
  const items = await navigator.clipboard.read()
  for (const item of items) {
    const type = item.types.find((t) => t.startsWith('image/'))
    if (type) return item.getType(type)
  }
  return null
}

/** 写入 HTML 富文本，并附带纯文本，供公众号等编辑器粘贴。 */
export async function writeSystemClipboardHtml(html: string, plain: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.write &&
      typeof ClipboardItem !== 'undefined'
    ) {
      const item = new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([plain], { type: 'text/plain' }),
      })
      await navigator.clipboard.write([item])
      return true
    }
  } catch {
    /* 调用方改走纯文本 */
  }
  return false
}
