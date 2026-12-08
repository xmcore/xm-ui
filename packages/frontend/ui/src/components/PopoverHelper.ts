export type Placement = 'top' | 'bottom' | 'left' | 'right' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight'

export const VIEWPORT_PADDING = 8
export const POPUP_GAP = 8
export const ARROW_SIZE = 10
export const ARROW_EDGE_PADDING = 14

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function normalizePlacement(input?: string): Placement {
  if (!input) return 'bottom'
  switch (input) {
    case 'top-start':
    case 'top-left':
      return 'topLeft'
    case 'top-end':
    case 'top-right':
      return 'topRight'
    case 'bottom-start':
    case 'bottom-left':
      return 'bottomLeft'
    case 'bottom-end':
    case 'bottom-right':
      return 'bottomRight'
    case 'left-start':
    case 'left-top':
      return 'topLeft'
    case 'left-end':
    case 'left-bottom':
      return 'bottomLeft'
    case 'right-start':
    case 'right-top':
      return 'topRight'
    case 'right-end':
    case 'right-bottom':
      return 'bottomRight'
    case 'top':
    case 'bottom':
    case 'left':
    case 'right':
    case 'topLeft':
    case 'topRight':
    case 'bottomLeft':
    case 'bottomRight':
      return input
    default:
      return 'bottom'
  }
}

export function getPlacementCandidates(preferred: Placement | string): Placement[] {
  const norm = normalizePlacement(preferred)
  const map: Record<Placement, Placement[]> = {
    top: ['top', 'bottom', 'right', 'left', 'topRight', 'topLeft', 'bottomRight', 'bottomLeft'],
    bottom: ['bottom', 'top', 'right', 'left', 'bottomRight', 'bottomLeft', 'topRight', 'topLeft'],
    left: ['left', 'right', 'top', 'bottom', 'topLeft', 'bottomLeft', 'topRight', 'bottomRight'],
    right: ['right', 'left', 'top', 'bottom', 'topRight', 'bottomRight', 'topLeft', 'bottomLeft'],
    topLeft: ['topLeft', 'topRight', 'bottomLeft', 'bottomRight', 'top', 'bottom', 'right', 'left'],
    topRight: ['topRight', 'topLeft', 'bottomRight', 'bottomLeft', 'top', 'bottom', 'left', 'right'],
    bottomLeft: ['bottomLeft', 'bottomRight', 'topLeft', 'topRight', 'bottom', 'top', 'right', 'left'],
    bottomRight: ['bottomRight', 'bottomLeft', 'topRight', 'topLeft', 'bottom', 'top', 'left', 'right']
  }
  return map[norm] || map.bottom || ['top', 'bottom', 'right', 'left']
}

export function getPositionByPlacement(
  triggerRect: DOMRect,
  popupW: number,
  popupH: number,
  placement: Placement
): { top: number; left: number } {
  switch (placement) {
    case 'bottom':
      return {
        top: triggerRect.bottom + POPUP_GAP,
        left: triggerRect.left + triggerRect.width / 2 - popupW / 2
      }
    case 'bottomLeft':
      return { top: triggerRect.bottom + POPUP_GAP, left: triggerRect.left }
    case 'bottomRight':
      return { top: triggerRect.bottom + POPUP_GAP, left: triggerRect.right - popupW }
    case 'left':
      return {
        top: triggerRect.top + triggerRect.height / 2 - popupH / 2,
        left: triggerRect.left - POPUP_GAP - popupW
      }
    case 'right':
      return {
        top: triggerRect.top + triggerRect.height / 2 - popupH / 2,
        left: triggerRect.right + POPUP_GAP
      }
    case 'topLeft':
      return { top: triggerRect.top - POPUP_GAP - popupH, left: triggerRect.left }
    case 'topRight':
      return { top: triggerRect.top - POPUP_GAP - popupH, left: triggerRect.right - popupW }
    case 'top':
    default:
      return {
        top: triggerRect.top - POPUP_GAP - popupH,
        left: triggerRect.left + triggerRect.width / 2 - popupW / 2
      }
  }
}

export function calcOverflow(
  top: number,
  left: number,
  popupW: number,
  popupH: number,
  viewportW: number,
  viewportH: number,
  sandboxRect?: DOMRect
): number {
  if (sandboxRect) {
    const overflowLeft = Math.max(0, (sandboxRect.left + VIEWPORT_PADDING) - left)
    const overflowRight = Math.max(0, left + popupW - (sandboxRect.right - VIEWPORT_PADDING))
    const overflowTop = Math.max(0, (sandboxRect.top + VIEWPORT_PADDING) - top)
    const overflowBottom = Math.max(0, top + popupH - (sandboxRect.bottom - VIEWPORT_PADDING))
    return overflowLeft + overflowRight + overflowTop + overflowBottom
  }
  const overflowLeft = Math.max(0, VIEWPORT_PADDING - left)
  const overflowRight = Math.max(0, left + popupW - (viewportW - VIEWPORT_PADDING))
  const overflowTop = Math.max(0, VIEWPORT_PADDING - top)
  const overflowBottom = Math.max(0, top + popupH - (viewportH - VIEWPORT_PADDING))
  return overflowLeft + overflowRight + overflowTop + overflowBottom
}

export function resolvePopupLayout(
  triggerRect: DOMRect,
  popupW: number,
  popupH: number,
  preferred?: string,
  triggerEl?: HTMLElement
): { placement: Placement; top: number; left: number } {
  const viewportW = window.innerWidth
  const viewportH = window.innerHeight

  const sandboxEl = triggerEl?.closest('[data-sandbox-viewport]')
  const sandboxRect = sandboxEl ? sandboxEl.getBoundingClientRect() : undefined

  let fallback: Placement = 'top'

  if (!preferred || preferred === 'auto') {
    const topSpace = triggerRect.top - (sandboxRect ? sandboxRect.top : 0)
    const bottomSpace = (sandboxRect ? sandboxRect.bottom : viewportH) - triggerRect.bottom
    const leftSpace = triggerRect.left - (sandboxRect ? sandboxRect.left : 0)
    const rightSpace = (sandboxRect ? sandboxRect.right : viewportW) - triggerRect.right

    const maxSpace = Math.max(topSpace, bottomSpace, leftSpace, rightSpace)
    if (maxSpace === topSpace) {
      fallback = 'top'
    } else if (maxSpace === bottomSpace) {
      fallback = 'bottom'
    } else if (maxSpace === leftSpace) {
      fallback = 'left'
    } else {
      fallback = 'right'
    }
  } else {
    fallback = normalizePlacement(preferred)
  }

  let bestPlacement = fallback
  let bestPos = getPositionByPlacement(triggerRect, popupW, popupH, fallback)
  let minOverflow = Number.POSITIVE_INFINITY

  for (const placement of getPlacementCandidates(fallback)) {
    const pos = getPositionByPlacement(triggerRect, popupW, popupH, placement)
    const overflow = calcOverflow(pos.top, pos.left, popupW, popupH, viewportW, viewportH, sandboxRect)
    if (overflow < minOverflow) {
      minOverflow = overflow
      bestPlacement = placement
      bestPos = pos
      if (overflow === 0) break
    }
  }

  if (sandboxRect) {
    return {
      placement: bestPlacement,
      top: clamp(bestPos.top, sandboxRect.top + VIEWPORT_PADDING, Math.max(sandboxRect.top + VIEWPORT_PADDING, sandboxRect.bottom - popupH - VIEWPORT_PADDING)),
      left: clamp(bestPos.left, sandboxRect.left + VIEWPORT_PADDING, Math.max(sandboxRect.left + VIEWPORT_PADDING, sandboxRect.right - popupW - VIEWPORT_PADDING))
    }
  }

  return {
    placement: bestPlacement,
    top: clamp(bestPos.top, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, viewportH - popupH - VIEWPORT_PADDING)),
    left: clamp(bestPos.left, VIEWPORT_PADDING, Math.max(VIEWPORT_PADDING, viewportW - popupW - VIEWPORT_PADDING))
  }
}

export function resolveArrow(
  placement: Placement,
  popupTop: number,
  popupLeft: number,
  popupW: number,
  popupH: number,
  triggerRect: DOMRect
): { className: string; style: Record<string, string> } {
  const triggerCenterX = triggerRect.left + triggerRect.width / 2
  const triggerCenterY = triggerRect.top + triggerRect.height / 2

  if (placement === 'top' || placement === 'topLeft' || placement === 'topRight') {
    const arrowLeft = clamp(
      triggerCenterX - popupLeft - ARROW_SIZE / 2,
      ARROW_EDGE_PADDING,
      popupW - ARROW_EDGE_PADDING - ARROW_SIZE
    )
    return {
      className: 'border-b border-r',
      style: { left: `${arrowLeft}px`, top: `${popupH - ARROW_SIZE / 2}px` }
    }
  }

  if (placement === 'bottom' || placement === 'bottomLeft' || placement === 'bottomRight') {
    const arrowLeft = clamp(
      triggerCenterX - popupLeft - ARROW_SIZE / 2,
      ARROW_EDGE_PADDING,
      popupW - ARROW_EDGE_PADDING - ARROW_SIZE
    )
    return {
      className: 'border-t border-l',
      style: { left: `${arrowLeft}px`, top: `${-ARROW_SIZE / 2}px` }
    }
  }

  if (placement === 'left') {
    const arrowTop = clamp(
      triggerCenterY - popupTop - ARROW_SIZE / 2,
      ARROW_EDGE_PADDING,
      popupH - ARROW_EDGE_PADDING - ARROW_SIZE
    )
    return {
      className: 'border-t border-r',
      style: { left: `${popupW - ARROW_SIZE / 2}px`, top: `${arrowTop}px` }
    }
  }

  const arrowTop = clamp(
    triggerCenterY - popupTop - ARROW_SIZE / 2,
    ARROW_EDGE_PADDING,
    popupH - ARROW_EDGE_PADDING - ARROW_SIZE
  )
  return {
    className: 'border-b border-l',
    style: { left: `${-ARROW_SIZE / 2}px`, top: `${arrowTop}px` }
  }
}
