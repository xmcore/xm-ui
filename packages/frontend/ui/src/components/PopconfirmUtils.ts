import type { JSX } from '../utils/solidCompat';
export interface PopconfirmConfirmInputConfig {
    expected: string
    placeholder?: string
}

export interface PopconfirmProps {
    title: string | JSX.Element
    description?: string | JSX.Element
    onConfirm: () => void | Promise<void>
    onCancel?: () => void
    children: JSX.Element
    okText?: string
    cancelText?: string
    okVariant?: 'primary' | 'danger' | 'warning'
    placement?: 'auto' | 'top' | 'bottom' | 'left' | 'right' | 'topRight' | 'topLeft' | 'bottomRight' | 'bottomLeft'
    /** 若设置，弹层内显示输入框，仅当内容与 expected 完全一致（trim）时「确定」可点 */
    confirmInput?: PopconfirmConfirmInputConfig
    disabled?: boolean
}

export type Placement = NonNullable<PopconfirmProps['placement']>

export const VIEWPORT_PADDING = 8
export const POPUP_GAP = 8
export const ARROW_SIZE = 10
export const ARROW_EDGE_PADDING = 14

export function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max)
}

export function getPlacementCandidates(preferred: Placement): Placement[] {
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
    return map[preferred] || map.top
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
    preferred?: PopconfirmProps['placement']
): { placement: Exclude<NonNullable<PopconfirmProps['placement']>, 'auto'>; top: number; left: number } {
    const fallback = (preferred && preferred !== 'auto') ? preferred : 'top'
    const viewportW = window.innerWidth
    const viewportH = window.innerHeight

    const sandboxEl = document.querySelector('[data-sandbox-viewport]')
    const sandboxRect = sandboxEl ? sandboxEl.getBoundingClientRect() : undefined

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
