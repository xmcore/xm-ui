/**
 * useDragToScroll — 鼠标按住内容左右拖拽滚动（Grab & Drag to Scroll）原子交互 Hook
 *
 * 广泛用于横向滚动列表、画廊胶囊流、水平 Dock 栏等。
 * 支持：
 *   1. 鼠标按下抓取拖拽（cursor-grab -> cursor-grabbing）
 *   2. 移动阈值判断（>4px 判定为拖拽，防止卡顿）
 *   3. 捕获阶段自动拦截拖拽松开时的误点击（Click Guard）
 *   4. 原生平滑滚动与滚轮 Y 轴转 X 轴兼容
 *   5. document 级 pointer 跟踪，子元素（Tab/按钮）上按下也可横向拖动
 */

export interface UseDragToScrollOptions {
  /** 允许在 button / role=button 上按下并拖动；短按仍触发原点击，默认 false */
  allowDragOnInteractive?: boolean
}

export interface DragToScrollHandlers {
  onPointerDown: (e: PointerEvent) => void
  onMouseDown: (e: MouseEvent) => void
  onMouseMove: (e: MouseEvent) => void
  onMouseUp: (e: MouseEvent) => void
  onMouseLeave: (e: MouseEvent) => void
  onClickCapture: (e: MouseEvent) => void
  onWheel: (e: WheelEvent) => void
}

export function useDragToScroll(
  getContainer: () => HTMLElement | undefined | null,
  options?: UseDragToScrollOptions,
): DragToScrollHandlers {
  let isPointerDown = false
  let startPageX = 0
  let scrollLeftStart = 0
  let hasDragged = false
  let lastDragTime = 0
  let detachDoc: (() => void) | null = null

  const isDragBlockedTarget = (target: HTMLElement | null) => {
    if (!target) return true
    if (target.closest('[data-no-drag-scroll]')) return true
    const block =
      'a[href], input, textarea, select, [data-ipicker-id]'
    if (!options?.allowDragOnInteractive) {
      return !!target.closest(`${block}, button, [role="button"]`)
    }
    return !!target.closest(block)
  }

  const clearDocListeners = () => {
    detachDoc?.()
    detachDoc = null
  }

  const startDrag = (clientX: number, target: HTMLElement | null) => {
    const el = getContainer()
    if (!el) return
    if (isDragBlockedTarget(target)) return
    if (el.scrollWidth <= el.clientWidth + 1) return

    clearDocListeners()
    isPointerDown = true
    hasDragged = false
    startPageX = clientX
    scrollLeftStart = el.scrollLeft

    const onDocMove = (ev: PointerEvent | MouseEvent) => {
      if (!isPointerDown || !getContainer()) return
      const walk = ev.clientX - startPageX
      if (Math.abs(walk) > 4) {
        hasDragged = true
        lastDragTime = Date.now()
        const node = getContainer()!
        node.scrollLeft = scrollLeftStart - walk
        if (ev.cancelable) ev.preventDefault()
      }
    }

    const onDocUp = () => {
      if (hasDragged) {
        lastDragTime = Date.now()
      }
      isPointerDown = false
      clearDocListeners()
    }

    document.addEventListener('pointermove', onDocMove)
    document.addEventListener('pointerup', onDocUp)
    document.addEventListener('pointercancel', onDocUp)
    document.addEventListener('mousemove', onDocMove)
    document.addEventListener('mouseup', onDocUp)
    detachDoc = () => {
      document.removeEventListener('pointermove', onDocMove)
      document.removeEventListener('pointerup', onDocUp)
      document.removeEventListener('pointercancel', onDocUp)
      document.removeEventListener('mousemove', onDocMove)
      document.removeEventListener('mouseup', onDocUp)
    }
  }

  // 使用 pointerdown 确保即使子元素 <Button> 在 onPointerDown 中 preventDefault 阻断了 mousedown，依然可拖拽
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    startDrag(e.clientX, e.target as HTMLElement)
  }

  const onMouseDown = (e: MouseEvent) => {
    if (e.button !== 0 || isPointerDown) return
    startDrag(e.clientX, e.target as HTMLElement)
  }

  const onMouseMove = (_e: MouseEvent) => {
    /* 拖拽改由 document 监听，避免光标落在子按钮上时容器收不到 move */
  }

  const onMouseUp = () => {
    /* 由 document mouseup 收尾 */
  }

  const onMouseLeave = () => {
    /* 不在 mouseleave 中断拖拽，防止滑出视口边缘时误停 */
  }

  const onClickCapture = (e: MouseEvent) => {
    const isRecentDrag = hasDragged || Date.now() - lastDragTime < 300
    if (isRecentDrag) {
      e.stopPropagation()
      e.stopImmediatePropagation()
      e.preventDefault()
      hasDragged = false
      lastDragTime = 0
    }
  }

  const onWheel = (e: WheelEvent) => {
    const el = getContainer()
    if (!el) return
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      el.scrollLeft += e.deltaY
      if (e.cancelable) {
        e.preventDefault()
      }
    }
  }

  return {
    onPointerDown,
    onMouseDown,
    onMouseMove,
    onMouseUp,
    onMouseLeave,
    onClickCapture,
    onWheel,
  }
}

/**
 * 原生绑定 pointerdown、wheel（passive: false）与 click 捕获拦截。
 * Solid/React 的 JSX onWheel 在 Chromium 下默认为 passive，无法 preventDefault。
 */
export function bindDragToScrollNativeListeners(
  el: HTMLElement,
  handlers: DragToScrollHandlers,
): () => void {
  el.addEventListener('pointerdown', handlers.onPointerDown)
  el.addEventListener('wheel', handlers.onWheel, { passive: false })
  el.addEventListener('click', handlers.onClickCapture, { capture: true })
  return () => {
    el.removeEventListener('pointerdown', handlers.onPointerDown)
    el.removeEventListener('wheel', handlers.onWheel)
    el.removeEventListener('click', handlers.onClickCapture, { capture: true })
  }
}