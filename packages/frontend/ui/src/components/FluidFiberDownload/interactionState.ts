import type { Fiber3D, DownloadTaskItem } from './types'

export interface InteractionState {
  mouseX: number
  mouseY: number
  mouseActive: boolean
  lastPluckedIndex: number
  contextMenuTask: { x: number; y: number; task: DownloadTaskItem } | null
  activeHoverFiber: Fiber3D | null
  /** 右键菜单打开时钉住光纤卡片，避免遮罩触发 pointerleave 导致卡片瞬间消失 */
  pinnedHoverFiber: Fiber3D | null
}

export function createInteractionState(): InteractionState {
  return {
    mouseX: -9999,
    mouseY: -9999,
    mouseActive: false,
    lastPluckedIndex: -1,
    contextMenuTask: null,
    activeHoverFiber: null,
    pinnedHoverFiber: null,
  }
}

/** 解析仍有效的钉住光纤（任务可能已从列表移除） */
export function resolvePinnedHoverFiber(
  state: InteractionState,
  fibers: Fiber3D[],
): Fiber3D | null {
  const pinned = state.pinnedHoverFiber
  if (!pinned?.targetTask) return null
  const id = pinned.targetTask.id
  const found = fibers.find((f) => f.targetTask?.id === id) || null
  if (!found) {
    state.pinnedHoverFiber = null
    return null
  }
  state.pinnedHoverFiber = found
  return found
}

export function taskSpeedZero(t: DownloadTaskItem, callbacks: { onPauseTask?: (id: string) => void }) {
  t.speed = 0
  callbacks.onPauseTask?.(t.id)
}
