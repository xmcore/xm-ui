import { createSignal, createMemo, onSettled } from '../utils/solidCompat';
import {
  applySheetDamping,
  computeSheetMaskOpacity,
  createVelocityTracker,
  evaluateSwipeRelease,
  extractPointerPoint,
  findBlockingScrollableAncestor,
  startSpringLoop,
} from '../utils/sheetSwipePhysics';

export interface UseSheetSwipeDismissOptions {
  enabled: () => boolean
  isFullScreen?: () => boolean
  dismissible?: () => boolean
  maxUpStretch?: number
  onDismiss: () => void
}

const EXCLUDED_SELECTOR =
  '.xm-dialog-footer, input, textarea, select, option, [contenteditable="true"], [role="slider"], [data-no-sheet-drag], [data-xm-sheet-no-drag], video, audio'
const HANDLE_SELECTOR = '.xm-dialog-handle-bar, .xm-dialog-header, .xm-sheet-handle'

/**
 * 底部弹层全区域（头部 + 内容区）下拉阻尼弹性惯性关闭 Hook
 *
 * - 通过 `{ passive: false }` 原生 touch 监听阻止浏览器原生滚动抢占 `pointercancel`
 * - 支持内容区滚动到顶后「不松手」连续无缝接管弹层下拉
 * - 兼容桌面端小窗口（<768px）鼠标左键拖拽，拖拽期间自动抑制文本选中与误点击
 * - 滑动窗口速度采样 + rAF 二阶弹簧阻尼回弹 + 动态惯性滑出
 */
export function useSheetSwipeDismiss(options: UseSheetSwipeDismissOptions) {
  let containerEl: HTMLElement | null = null
  let detachContainerListeners: (() => void) | null = null
  let isActivePointer = false
  let isTouchSession = false
  let isDirectHandle = false
  let isDragging = false
  let lockedAxis: 'x' | 'y' | null = null
  let startX = 0
  let startY = 0
  let anchorY = 0
  let activePointerId: number | null = null
  let cancelSpring: (() => void) | null = null
  let closeTimerId: ReturnType<typeof setTimeout> | null = null
  let springVelPxPerSec = 0

  const velocityTracker = createVelocityTracker(90)
  const [offsetY, setOffsetY] = createSignal(0)
  const [isDraggingState, setIsDraggingState] = createSignal(false)
  const [isClosing, setIsClosing] = createSignal(false)
  const [closingDurationMs, setClosingDurationMs] = createSignal(200)

  const cancelAnimations = () => {
    cancelSpring?.()
    cancelSpring = null
    if (closeTimerId !== null) {
      clearTimeout(closeTimerId)
      closeTimerId = null
    }
  }

  const getSheetHeight = () => {
    if (containerEl && containerEl.offsetHeight > 0) return containerEl.offsetHeight
    return typeof window !== 'undefined' ? Math.round(window.innerHeight * 0.65) : 480
  }

  const maskOpacity = createMemo(() => {
    if (!options.enabled()) return 1
    return computeSheetMaskOpacity(offsetY(), getSheetHeight(), isClosing())
  })

  const suppressNextClickOnce = () => {
    if (!containerEl) return
    const targetEl = containerEl
    const blocker = (ev: MouseEvent) => {
      ev.preventDefault()
      ev.stopPropagation()
    }
    targetEl.addEventListener('click', blocker, { capture: true, once: true })
    setTimeout(() => targetEl.removeEventListener('click', blocker, { capture: true }), 60)
  }

  const triggerSpringBack = (initialPos: number, initialVelPxPerMs: number) => {
    cancelAnimations()
    cancelSpring = startSpringLoop(
      initialPos,
      initialVelPxPerMs,
      (pos, vel) => {
        springVelPxPerSec = vel
        setOffsetY(pos)
      },
      () => {
        cancelSpring = null
        springVelPxPerSec = 0
        setOffsetY(0)
      },
    )
  }

  const resetGestureState = () => {
    isActivePointer = false
    isTouchSession = false
    isDragging = false
    lockedAxis = null
    activePointerId = null
    velocityTracker.reset()
    setIsDraggingState(false)
  }

  const beginSession = (e: any, isTouch: boolean) => {
    if (!options.enabled() || options.isFullScreen?.() || isClosing()) return
    if (!isTouch) {
      const isMouse = e.pointerType === 'mouse' || (!e.touches && typeof e.button === 'number')
      if (isMouse && (e.button !== 0 || ('buttons' in e && typeof e.buttons === 'number' && (e.buttons & 1) !== 1))) {
        return
      }
    }

    const target = e.target as HTMLElement | null
    if (target?.closest(EXCLUDED_SELECTOR)) return
    if (!isTouch && target?.closest('[data-xm-dialog-selectable]')) return

    const pt = extractPointerPoint(e)
    if (!pt) return

    const currentOffset = offsetY()
    cancelAnimations()

    isActivePointer = true
    isTouchSession = isTouch
    isDirectHandle = !!(target && target.closest(HANDLE_SELECTOR))
    isDragging = currentOffset > 2
    lockedAxis = isDragging ? 'y' : null
    startX = pt.x
    startY = pt.y
    anchorY = isDragging ? pt.y - currentOffset / 0.96 : pt.y
    activePointerId = !isTouch && typeof e.pointerId === 'number' ? e.pointerId : null
    velocityTracker.reset()
    velocityTracker.push(pt.y)
    if (isDragging) setIsDraggingState(true)
  }

  const moveSession = (e: any, isTouch: boolean) => {
    if (!isActivePointer || !options.enabled() || options.isFullScreen?.() || isClosing()) return
    if (!isTouch) {
      const isMouse = e.pointerType === 'mouse' || (!e.touches && typeof e.clientX === 'number')
      if (isMouse && 'buttons' in e && typeof e.buttons === 'number' && (e.buttons & 1) !== 1) {
        endSession(e)
        return
      }
    }

    const pt = extractPointerPoint(e)
    if (!pt || lockedAxis === 'x') return

    const totalDeltaX = Math.abs(pt.x - startX)
    const totalDeltaY = pt.y - startY

    if (!isDragging) {
      if (!isDirectHandle && totalDeltaX > Math.abs(totalDeltaY) && totalDeltaX > 10) {
        lockedAxis = 'x'
        return
      }
      if (!isDirectHandle && findBlockingScrollableAncestor(e.target, containerEl, 'down')) {
        anchorY = pt.y
        return
      }

      const deltaFromAnchor = pt.y - anchorY
      const threshold = isDirectHandle ? 3 : (isTouch ? 6 : 8)
      const triggered = isDirectHandle ? Math.abs(deltaFromAnchor) > threshold : deltaFromAnchor > threshold
      if (triggered) {
        isDragging = true
        lockedAxis = 'y'
        anchorY = pt.y - (deltaFromAnchor > 0 ? 2 : -2)
        setIsDraggingState(true)
        if (typeof window !== 'undefined' && !isTouch) {
          window.getSelection?.()?.removeAllRanges?.()
        }
      }
    }

    if (isDragging) {
      if (e.cancelable && typeof e.preventDefault === 'function') e.preventDefault()
      if (!isTouch && activePointerId !== null && containerEl && typeof containerEl.setPointerCapture === 'function' && !containerEl.hasPointerCapture?.(activePointerId)) {
        try { containerEl.setPointerCapture(activePointerId) } catch (_) {}
      }
      velocityTracker.push(pt.y)
      const damped = applySheetDamping(pt.y - anchorY, {
        sheetHeight: getSheetHeight(),
        dismissible: options.dismissible ? options.dismissible() : true,
        maxUpStretch: options.maxUpStretch ?? 0,
      })
      setOffsetY(damped)
    }
  }

  const endSession = (e?: any) => {
    if (!isActivePointer) return
    const wasDragging = isDragging
    const releaseVelocity = velocityTracker.getVelocity()

    if (activePointerId !== null && containerEl && typeof containerEl.releasePointerCapture === 'function') {
      try { containerEl.releasePointerCapture(activePointerId) } catch (_) {}
    }
    resetGestureState()

    if (!options.enabled() || !wasDragging) {
      if (offsetY() !== 0) triggerSpringBack(offsetY(), springVelPxPerSec / 1000)
      return
    }

    suppressNextClickOnce()
    const currentOffset = offsetY()
    const sheetH = getSheetHeight()
    const decision = evaluateSwipeRelease(currentOffset, releaseVelocity, sheetH, {
      dismissible: options.dismissible ? options.dismissible() : true,
    })

    if (decision.shouldClose) {
      setClosingDurationMs(decision.flingDurationMs)
      setIsClosing(true)
      const exitY = typeof window !== 'undefined' ? Math.max(window.innerHeight || 800, sheetH + 40) : 800
      setOffsetY(exitY)
      closeTimerId = setTimeout(() => {
        options.onDismiss()
        closeTimerId = setTimeout(() => {
          setOffsetY(0)
          setIsClosing(false)
        }, 60)
      }, decision.flingDurationMs)
    } else {
      triggerSpringBack(currentOffset, releaseVelocity)
    }
  }

  onSettled(() => {
    if (typeof window === 'undefined') return
    const onWinPointerMove = (we: PointerEvent) => {
      if (isActivePointer && !isTouchSession) moveSession(we, false)
    }
    const onWinPointerEnd = (we: PointerEvent) => {
      if (isActivePointer && !isTouchSession) endSession(we)
    }
    window.addEventListener('pointermove', onWinPointerMove)
    window.addEventListener('pointerup', onWinPointerEnd)
    window.addEventListener('pointercancel', onWinPointerEnd)
    return () => {
      cancelAnimations()
      detachContainerListeners?.()
      window.removeEventListener('pointermove', onWinPointerMove)
      window.removeEventListener('pointerup', onWinPointerEnd)
      window.removeEventListener('pointercancel', onWinPointerEnd)
    }
  })

  const bindContainer = (el: HTMLElement | null) => {
    if (el === containerEl) return
    detachContainerListeners?.()
    detachContainerListeners = null
    containerEl = el
    if (!el) return

    const onTouchStart = (e: TouchEvent) => beginSession(e, true)
    const onTouchMove = (e: TouchEvent) => moveSession(e, true)
    const onTouchEnd = (e: TouchEvent) => endSession(e)
    const onTouchCancel = (e: TouchEvent) => endSession(e)

    el.addEventListener('touchstart', onTouchStart, { passive: true })
    el.addEventListener('touchmove', onTouchMove, { passive: false })
    el.addEventListener('touchend', onTouchEnd, { passive: true })
    el.addEventListener('touchcancel', onTouchCancel, { passive: true })

    detachContainerListeners = () => {
      el.removeEventListener('touchstart', onTouchStart)
      el.removeEventListener('touchmove', onTouchMove)
      el.removeEventListener('touchend', onTouchEnd)
      el.removeEventListener('touchcancel', onTouchCancel)
    }
  }

  return {
    touchOffset: offsetY,
    isDraggingTouch: isDraggingState,
    isClosingAnimation: isClosing,
    offset: offsetY,
    isDragging: isDraggingState,
    isClosing,
    closingDurationMs,
    maskOpacity,
    bindContainer,
    handlePointerStart: (e: any) => { if (!(e?.pointerType === 'touch' && containerEl)) beginSession(e, false) },
    handlePointerMove: (e: any) => { if (!(e?.pointerType === 'touch' && containerEl) && typeof window === 'undefined') moveSession(e, false) },
    handlePointerEnd: (e?: any) => { if (!(e?.pointerType === 'touch' && containerEl)) endSession(e) },
    handlePointerCancel: (e?: any) => { if (!(e?.pointerType === 'touch' && containerEl)) endSession(e) },
  }
}
