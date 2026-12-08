import { xmZVar } from '@xmcore/tokens';
import { type JSX, createSignal, createMemo, onCleanup, Portal, createEffect, Show } from '../utils/solidCompat';
export interface TooltipProps {
  content: JSX.Element | string
  placement?: 'top' | 'bottom' | 'left' | 'right'
  children: JSX.Element
  class?: string
  interactive?: boolean
  showArrow?: boolean
  /** 主题风格：'dark'（默认深色背景）| 'light'（生态浅色白底标准） */
  theme?: 'dark' | 'light'
  popupClass?: string
  popupStyle?: JSX.CSSProperties
  /** 手动受控打开/关闭 Tooltip */
  open?: boolean
  onOpenChange?: (open: boolean) => void
  /** 在 flex 父级内撑满槽位（替代默认 inline-flex，避免子项 h-full 塌陷） */
  fill?: boolean
}

const GAP = 8
const VIEW_MARGIN = 8

type Placement = 'top' | 'bottom' | 'left' | 'right'

function computePlacement(
  trigger: DOMRect,
  tt: DOMRect,
  preferred: Placement,
): { top: number; left: number; placement: Placement; arrowLeft?: number; arrowTop?: number } {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const tw = tt.width
  const th = tt.height

  let placement = preferred

  const fitsTop = trigger.top - GAP - th >= VIEW_MARGIN
  const fitsBottom = trigger.bottom + GAP + th <= vh - VIEW_MARGIN
  const fitsLeft = trigger.left - GAP - tw >= VIEW_MARGIN
  const fitsRight = trigger.right + GAP + tw <= vw - VIEW_MARGIN

  if (preferred === 'top') placement = (!fitsTop && fitsBottom) ? 'bottom' : (!fitsTop && !fitsBottom) ? (vh - trigger.bottom > trigger.top ? 'bottom' : 'top') : 'top'
  else if (preferred === 'bottom') placement = (!fitsBottom && fitsTop) ? 'top' : (!fitsBottom && !fitsTop) ? (vh - trigger.bottom > trigger.top ? 'bottom' : 'top') : 'bottom'
  else if (preferred === 'left') placement = (!fitsLeft && fitsRight) ? 'right' : (!fitsLeft && !fitsRight) ? (vw - trigger.right > trigger.left ? 'right' : 'left') : 'left'
  else if (preferred === 'right') placement = (!fitsRight && fitsLeft) ? 'left' : (!fitsRight && !fitsLeft) ? (vw - trigger.right > trigger.left ? 'right' : 'left') : 'right'

  let top = 0, left = 0
  if (placement === 'top') { top = trigger.top - GAP - th; left = trigger.left + trigger.width / 2 - tw / 2 }
  else if (placement === 'bottom') { top = trigger.bottom + GAP; left = trigger.left + trigger.width / 2 - tw / 2 }
  else if (placement === 'left') { left = trigger.left - GAP - tw; top = trigger.top + trigger.height / 2 - th / 2 }
  else { left = trigger.right + GAP; top = trigger.top + trigger.height / 2 - th / 2 }

  left = Math.max(VIEW_MARGIN, Math.min(left, vw - VIEW_MARGIN - tw))
  top = Math.max(VIEW_MARGIN, Math.min(top, vh - VIEW_MARGIN - th))

  let arrowLeft: number | undefined, arrowTop: number | undefined
  if (placement === 'top' || placement === 'bottom') {
    arrowLeft = Math.max(12, Math.min(trigger.left + trigger.width / 2 - left, tw - 12))
  } else {
    arrowTop = Math.max(12, Math.min(trigger.top + trigger.height / 2 - top, th - 12))
  }

  return { top, left, placement, arrowLeft, arrowTop }
}

function arrowClass(placement: Placement): string {
  switch (placement) {
    case 'bottom':
      return 'bottom-full -translate-x-1/2 border-l-transparent border-r-transparent border-t-transparent'
    case 'left':
      return 'left-full -translate-y-1/2 border-t-transparent border-b-transparent border-r-transparent'
    case 'right':
      return 'right-full -translate-y-1/2 border-t-transparent border-b-transparent border-l-transparent'
    default:
      return 'top-full -translate-x-1/2 border-l-transparent border-r-transparent border-b-transparent'
  }
}

export function Tooltip(props: TooltipProps) {
  
  const [internalVisible, setInternalVisible] = createSignal(false)
  const visible = createMemo(() => (typeof props.open === 'boolean' ? props.open : internalVisible()))
  const setVisible = (v: boolean) => {
    setInternalVisible(v)
    props.onOpenChange?.(v)
  }
  const [coords, setCoords] = createSignal<{ top: number; left: number; placement: Placement; arrowLeft?: number; arrowTop?: number } | null>(null)

  createEffect(
    () => visible(),
    (v) => {
      if (v) {
        schedulePositionUpdate()
      }
    }
  )

  let triggerRef: HTMLDivElement | undefined
  let tooltipRef: HTMLDivElement | undefined
  let timer: ReturnType<typeof setTimeout> | null = null
  let posRaf = 0
  /** 首次离屏时部分浏览器对 fixed 的 getBoundingClientRect 宽高为 0，需多帧重试 */
  let measureTries = 0
  const MAX_MEASURE_TRIES = 12

  const preferredPlacement = (): Placement => props.placement ?? 'top'

  const updateFloatingPosition = () => {
    if (!visible() || !triggerRef || !tooltipRef) return
    const tr = triggerRef.getBoundingClientRect()
    let w = 0
    let h = 0
    const tt = tooltipRef.getBoundingClientRect()
    w = tt.width
    h = tt.height
    if (w < 1 && h < 1) {
      w = tooltipRef.offsetWidth
      h = tooltipRef.offsetHeight
    }
    if (w < 1 && h < 1) {
      measureTries += 1
      if (measureTries < MAX_MEASURE_TRIES) {
        requestAnimationFrame(() => updateFloatingPosition())
      }
      return
    }
    measureTries = 0
    const trRect = tr
    const fakeTt: DOMRect = {
      x: 0,
      y: 0,
      width: w,
      height: h,
      top: 0,
      left: 0,
      right: w,
      bottom: h,
      toJSON: () => '',
    }
    setCoords(computePlacement(trRect, fakeTt, preferredPlacement()))
  }

  const schedulePositionUpdate = () => {
    if (posRaf) cancelAnimationFrame(posRaf)
    posRaf = requestAnimationFrame(() => {
      posRaf = requestAnimationFrame(() => {
        posRaf = 0
        updateFloatingPosition()
      })
    })
  }

  const isTouchOrMobile = () => {
    if (typeof window === 'undefined') return false
    return window.innerWidth < 640 || ('ontouchstart' in window && !window.matchMedia?.('(hover: hover)').matches)
  }

  const handleMouseEnter = () => {
    if (typeof props.open !== 'boolean' && isTouchOrMobile()) return
    if (timer) clearTimeout(timer)
    if (visible()) return
    measureTries = 0
    setCoords(null)
    setVisible(true)
  }

  const handleMouseLeave = () => {
    if (props.interactive) {
      timer = setTimeout(() => {
        setVisible(false)
        setCoords(null)
      }, 250)
    } else {
      setVisible(false)
      setCoords(null)
    }
  }

  /** 非受控态：按下触发器即收起，避免全屏 Dialog、路由切换等导致 mouseleave 丢失而 Portal 气泡常驻 */
  const dismissIfUncontrolled = () => {
    if (typeof props.open === 'boolean') return
    if (timer) clearTimeout(timer)
    setVisible(false)
    setCoords(null)
  }

  const handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    dismissIfUncontrolled()
  }

  // ── 性能优化：滚动/resize 监听器动态绑定 ────────────────────────
  // 原实现：每个 Tooltip 挂载时就向 window 注册 scroll capture 监听。
  // 虚拟滚动中同屏可能有 60+ 个 Tooltip 同时存在，滚动时 60 个监听器
  // 全部触发，每个都调用 getBoundingClientRect()（强制同步 layout reflow），
  // 并发 reflow 打满主线程，导致滚动冻结数秒。
  //
  // 修复方案：仅在 visible === true 时才注册监听，visible 变 false 立即清除，
  // 保证滚动期间非激活 Tooltip 零开销。
  createEffect(
    () => visible(),
    (isVisible) => {
      if (!isVisible) return
      const onScrollOrResize = () => {
        if (!visible()) return
        schedulePositionUpdate()
      }
      window.addEventListener('scroll', onScrollOrResize, true)
      window.addEventListener('resize', onScrollOrResize)
      return () => {
        window.removeEventListener('scroll', onScrollOrResize, true)
        window.removeEventListener('resize', onScrollOrResize)
      }
    }
  )
  // ────────────────────────────────────────────────────────────────

  onCleanup(() => {
    if (timer) clearTimeout(timer)
    if (posRaf) cancelAnimationFrame(posRaf)
  })

  const c = () => coords()

  return (
    <div
      ref={triggerRef}
      class={`relative ${props.fill ? 'flex h-full min-h-0 min-w-0 items-stretch' : 'inline-flex'} ${props.class || ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onPointerDown={handlePointerDown}
    >
      {props.children}
      <Show when={visible() && props.content}>
        <Portal>
          <div
            ref={tooltipRef}
            class={`fixed px-3 py-2 text-xs rounded-xl shadow-lg animate-fade-in ${
              props.theme === 'light'
                ? 'text-gray-900 bg-white border border-gray-200 shadow-xl'
                : 'text-white'
            } ${props.interactive ? 'pointer-events-auto' : 'pointer-events-none'} ${props.popupClass || ''}`}
            style={{
              top: c() ? `${c()?.top}px` : '-9999px',
              left: c() ? `${c()?.left}px` : '-9999px',
              'max-width': 'max-content',
              width: 'max-content',
              'z-index': xmZVar('tooltip'),
              opacity: c() ? 1 : 0,
              transition: 'opacity 80ms ease-out',
              ...(props.theme === 'light'
                ? {
                    '--text-primary': '#111827',
                    '--text-secondary': '#4b5563',
                    '--text-muted': '#6b7280',
                    '--text-ghost': '#9ca3af',
                    '--border-subtle': '#e5e7eb',
                    'background-color': 'var(--tooltip-bg, #ffffff)',
                  }
                : {
                    // 强制 Tooltip 内部的语义颜色为亮色，防止在深色背景下出现黑底黑字
                    '--text-primary': '#ffffff',
                    '--text-secondary': 'rgba(255, 255, 255, 0.85)',
                    '--text-muted': 'rgba(255, 255, 255, 0.65)',
                    '--text-ghost': 'rgba(255, 255, 255, 0.45)',
                    '--border-subtle': 'rgba(255, 255, 255, 0.15)',
                    'background-color': 'var(--tooltip-bg, #1e293b)',
                  }),
              ...(props.popupStyle as any)
            }}
            onMouseEnter={() => { if (props.interactive) handleMouseEnter(); }}
            onMouseLeave={() => { if (props.interactive) handleMouseLeave(); }}
          >
            <Show when={props.showArrow !== false && c()}>
              <div 
                class={`absolute border-[5px] border-solid ${arrowClass(c()?.placement || preferredPlacement())}`} 
                style={{
                  'border-top-color': (c()?.placement || preferredPlacement()) === 'top' ? (props.theme === 'light' ? 'var(--tooltip-bg, #ffffff)' : 'var(--tooltip-bg, #1e293b)') : 'transparent',
                  'border-bottom-color': (c()?.placement || preferredPlacement()) === 'bottom' ? (props.theme === 'light' ? 'var(--tooltip-bg, #ffffff)' : 'var(--tooltip-bg, #1e293b)') : 'transparent',
                  'border-left-color': (c()?.placement || preferredPlacement()) === 'left' ? (props.theme === 'light' ? 'var(--tooltip-bg, #ffffff)' : 'var(--tooltip-bg, #1e293b)') : 'transparent',
                  'border-right-color': (c()?.placement || preferredPlacement()) === 'right' ? (props.theme === 'light' ? 'var(--tooltip-bg, #ffffff)' : 'var(--tooltip-bg, #1e293b)') : 'transparent',
                  left: ((c()?.placement || preferredPlacement()) === 'top' || (c()?.placement || preferredPlacement()) === 'bottom') ? `${c()?.arrowLeft ?? 0}px` : undefined,
                  top: ((c()?.placement || preferredPlacement()) === 'left' || (c()?.placement || preferredPlacement()) === 'right') ? `${c()?.arrowTop ?? 0}px` : undefined,
                }}
              />
            </Show>

            <div class="relative z-10 select-text">{props.content}</div>
          </div>
        </Portal>
      </Show>
    </div>
  )
}
