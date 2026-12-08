/**
 * useTauriWindowDrag — 全生态共享「按住拖动窗口」能力
 *
 * 背景：`Dialog fullScreen` / `hideHeader` 时头部拖拽区（data-tauri-drag-region）不渲染，
 * 全屏播放器、全屏工作台等场景会出现「按住鼠标拖不动窗口」。
 * 本 hook 供这类无头全屏容器复用原生窗口拖动，避免各产品重复手写。
 */
import { isTauriEnv } from './useDialogDrag'

const NO_DRAG_SELECTOR = 'button, input, textarea, a, [role="button"], [data-xm-no-window-drag], .no-drag, [data-tauri-drag-region="false"]'

/** 同步直通外壳单例或 Tauri 原生 IPC 起拖（严禁绕过全局去重裸调动态 import） */
export function triggerSharedStartDrag() {
  const g = globalThis as {
    __XM_START_DRAG__?: () => Promise<void>
    __TAURI_INTERNALS__?: { invoke?: (cmd: string) => Promise<unknown> }
  }
  if (typeof g.__XM_START_DRAG__ === 'function') {
    void g.__XM_START_DRAG__()
    return
  }
  if (typeof g.__TAURI_INTERNALS__?.invoke === 'function') {
    void g.__TAURI_INTERNALS__.invoke('plugin:window|start_dragging')
  }
}

export function useTauriWindowDrag() {
  /** 供主动命令式场景（如移动阈值后）调用 */
  const startWindowDrag = (e: MouseEvent) => {
    if (e.button !== 0 || !isTauriEnv()) return
    const target = e.target as HTMLElement | null
    if (target?.closest(NO_DRAG_SELECTOR)) return
    if (typeof window !== 'undefined' && window !== window.parent) return
    triggerSharedStartDrag()
  }

  /** 双击最大化/还原 */
  const toggleWindowMaximize = (e: MouseEvent) => {
    if (!isTauriEnv() || e.detail !== 2) return
    const invoke = (globalThis as { __TAURI_INTERNALS__?: { invoke?: (cmd: string) => Promise<unknown> } })
      .__TAURI_INTERNALS__?.invoke
    if (typeof invoke === 'function') {
      void invoke('plugin:window|internal_toggle_maximize')
    }
  }

  /** 声明式拖拽区属性：仅标 data-tauri-drag-region="deep" 交由 @xm/shell 统一委托，严禁同时再挂 onMouseDown 二次触发 */
  const dragRegionProps = {
    'data-tauri-drag-region': 'deep' as const,
  }

  return { startWindowDrag, toggleWindowMaximize, dragRegionProps }
}
