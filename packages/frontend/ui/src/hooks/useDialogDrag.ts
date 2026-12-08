import { createSignal, createEffect } from '../utils/solidCompat';

export const isTauriEnv = () => {
  if (typeof window === 'undefined') return false;
  const origin = window.location?.origin || '';
  const proto = window.location?.protocol || '';
  if (
    origin.includes('tauri.localhost') ||
    proto === 'tauri:' ||
    '__TAURI__' in window ||
    '__TAURI_INTERNALS__' in window ||
    '__TAURI_IPC__' in window
  ) {
    return true;
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('app_runtime') === 'tauri' || params.get('client') === 'tauri';
};

/** 同步检测（已废弃，恒返回 false） */
const _isPywebviewEnvSync = () => false;

const [_isPywebview] = createSignal(false);

/**
 * @deprecated 历史 Pywebview 环境信号，恒返回 false
 */
export function usePywebviewEnvSignal() {
  return _isPywebview;
}

/** 兼容旧签名的同步函数（已废弃，恒返回 false） */
export const isPywebviewEnv = _isPywebviewEnvSync;

export interface UseDialogDragProps {
  open: boolean | (() => boolean)
  fullScreen?: boolean | (() => boolean)
  isMobile: () => boolean
  onClose?: () => void
  onOpenChange?: (open: boolean) => void
}

export function useDialogDrag(props: UseDialogDragProps) {
  const [offset, setOffset] = createSignal({ x: 0, y: 0 })
  const [localFullScreen, setLocalFullScreen] = createSignal(false)

  const isOpen = () => typeof props.open === 'function' ? props.open() : props.open
  const isFullScreen = () => typeof props.fullScreen === 'function' ? props.fullScreen() : Boolean(props.fullScreen)

  createEffect(() => [isOpen()], ([open]) => {
    if (open) {
      queueMicrotask(() => {
        setOffset({ x: 0, y: 0 })
        setLocalFullScreen(false)
      })
    }
  })

  const handleHeaderMouseDown = (e: MouseEvent) => {
    // 仅响应左键、且没有点击到关闭/返回等交互控件，以及可复制的标题/描述文字
    if (e.button !== 0) return
    const target = e.target as HTMLElement
    if (target.closest('button, input, a, [role="button"], [data-xm-dialog-selectable]')) return
    if (typeof window === 'undefined') return

    // 1. Tauri 顶层主窗口：Dialog Header 已标记 data-tauri-drag-region="deep"，
    // 单击拖窗与双击最大化统一由 @xm/shell 全局捕获委托同步处理，严禁此处二次调用 startDragging() 互掐！
    // 仅当嵌套在子 iframe 时通过 postMessage 通知父窗口代理起拖。
    if (isTauriEnv()) {
      if (e.detail === 1 && window !== window.parent) {
        window.parent.postMessage({ type: 'xm-window-drag' }, '*')
      }
      return
    }

    // 2. Web: 网页端内拖拽与双击最大化
    if (e.detail === 2) {
      if (!isFullScreen() && !props.isMobile()) {
        setLocalFullScreen(!localFullScreen())
      }
      return
    }

    if (isFullScreen() || localFullScreen() || props.isMobile()) return

    const dialogEl = (e.currentTarget as HTMLElement).closest('.relative.z-10') as HTMLElement | null
    if (!dialogEl) return

    const rect = dialogEl.getBoundingClientRect()
    const W = rect.width
    const H = rect.height

    const paddingBuffer = 16
    const maxX = Math.max(0, (window.innerWidth - W) / 2 - paddingBuffer)
    const minX = -maxX
    const maxY = Math.max(0, (window.innerHeight - H) / 2 - paddingBuffer)
    const minY = -maxY

    const startX = e.clientX
    const startY = e.clientY
    const initialOffsetX = offset().x
    const initialOffsetY = offset().y

    const handlePointerMove = (moveEv: PointerEvent) => {
      const dx = moveEv.clientX - startX
      const dy = moveEv.clientY - startY
      setOffset({
        x: Math.max(minX, Math.min(maxX, initialOffsetX + dx)),
        y: Math.max(minY, Math.min(maxY, initialOffsetY + dy))
      })
    }

    const handlePointerUp = () => {
      document.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('pointerup', handlePointerUp)
    }

    document.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('pointerup', handlePointerUp)
  }

  return {
    offset,
    localFullScreen,
    handleHeaderMouseDown
  }
}
