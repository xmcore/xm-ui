import { xmZVar } from '@xmcore/tokens';
import { createSignal, type JSX, onSettled, Show, Portal, createEffect } from '../utils/solidCompat';
import { type Placement, resolvePopupLayout, resolveArrow } from './PopoverHelper';
import { useGlass } from '../contexts/GlassContext';
export interface PopoverProps {
  content: JSX.Element | string
  title?: string | JSX.Element
  trigger?: 'hover' | 'click' | 'manual'
  placement?:
    | 'auto'
    | 'top'
    | 'bottom'
    | 'left'
    | 'right'
    | 'topLeft'
    | 'topRight'
    | 'bottomLeft'
    | 'bottomRight'
    | 'bottom-start'
    | 'bottom-end'
    | 'top-start'
    | 'top-end'
    | 'left-start'
    | 'left-end'
    | 'right-start'
    | 'right-end'
  children: JSX.Element
  class?: string
  showArrow?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  noPadding?: boolean
  popupClass?: string
  maxWidth?: string
  /** 弹层内联样式（如与触发器等宽） */
  popupStyle?: JSX.CSSProperties
  /** 是否为无背景、无边框、无阴影、无箭头的完全透空沉浸模式 */
  plain?: boolean
  mount?: HTMLElement
}

export function Popover(props: PopoverProps) {
  const isGlass = useGlass()

  const [internalOpen, setInternalOpen] = createSignal(false)
  const [fullscreenMount, setFullscreenMount] = createSignal<HTMLElement | undefined>((typeof document !== 'undefined' && (document.fullscreenElement as HTMLElement)) || undefined)
  
  const open = () => props.open !== undefined ? props.open : internalOpen()
  const setOpen = (val: boolean) => {
    if (props.open === undefined) {
      setInternalOpen(val)
    }
    props.onOpenChange?.(val)
  }

  const [popupTop, setPopupTop] = createSignal(-999)
  const [popupLeft, setPopupLeft] = createSignal(-999)
  const [arrowState, setArrowState] = createSignal<{ className: string; style: Record<string, string> }>({
    className: 'border-b border-r',
    style: {}
  })

  let containerRef: HTMLDivElement | undefined
  let popupRef: HTMLDivElement | undefined
  let rafId: number | undefined
  let hoverTimer: ReturnType<typeof setTimeout> | null = null

  const triggerType = () => props.trigger ?? 'hover'
  const shouldShowArrow = () => props.plain ? false : (props.showArrow ?? true)

  function updatePopupLayout() {
    if (!containerRef || !popupRef || !open()) return
    const triggerRect = containerRef.getBoundingClientRect()
    const popupW = popupRef.offsetWidth
    const popupH = popupRef.offsetHeight

    const layout = resolvePopupLayout(triggerRect, popupW, popupH, props.placement, containerRef)
    setPopupTop(layout.top)
    setPopupLeft(layout.left)
    setArrowState(resolveArrow(layout.placement, layout.top, layout.left, popupW, popupH, triggerRect))
  }

  function scheduleLayoutUpdate() {
    if (rafId !== undefined) {
      cancelAnimationFrame(rafId)
    }
    rafId = requestAnimationFrame(() => {
      rafId = undefined
      updatePopupLayout()
    })
  }

  // Hover 事件处理
  const handleMouseEnter = () => {
    if (triggerType() !== 'hover') return
    if (hoverTimer) clearTimeout(hoverTimer)
    if (open()) return
    setOpen(true)
  }

  const handleMouseLeave = () => {
    if (triggerType() !== 'hover') return
    hoverTimer = setTimeout(() => {
      setOpen(false)
    }, 200)
  }

  // Click 事件处理
  const handleClick = (e: MouseEvent) => {
    if (triggerType() !== 'click') return
    e.stopPropagation()
    setOpen(!open())
  }

  createEffect(() => [open()], ([isOpen]) => {
    if (isOpen) {
      scheduleLayoutUpdate()
    }
  })

  createEffect(() => [open(), props.plain], ([isOpen, plain]) => {
    if (isOpen && plain && popupRef) {
      popupRef.style.setProperty('background', 'transparent', 'important')
      popupRef.style.setProperty('backdrop-filter', 'none', 'important')
      popupRef.style.setProperty('-webkit-backdrop-filter', 'none', 'important')
      popupRef.style.setProperty('border', '0', 'important')
      popupRef.style.setProperty('box-shadow', 'none', 'important')
    }
  })

  // ── 性能优化：仅在 open 激活状态下动态监听 scroll 与 resize（返回 cleanup，禁止 onCleanup）──
  createEffect(
    () => open(),
    (isOpen) => {
      if (!isOpen) return
      window.addEventListener('scroll', scheduleLayoutUpdate, true)
      window.addEventListener('resize', scheduleLayoutUpdate)
      return () => {
        window.removeEventListener('scroll', scheduleLayoutUpdate, true)
        window.removeEventListener('resize', scheduleLayoutUpdate)
      }
    },
  )

  createEffect(
    () => [open(), triggerType()],
    ([isOpen, mode]) => {
      if (!isOpen || mode !== 'click') return
      const onGlobalClose = () => setOpen(false)
      window.addEventListener('xm-close-click-popovers', onGlobalClose)
      return () => window.removeEventListener('xm-close-click-popovers', onGlobalClose)
    },
  )

  onSettled(() => {
    const handleDocumentClick = (e: MouseEvent | TouchEvent) => {
      if ((triggerType() === 'click' || triggerType() === 'manual') && open() && containerRef && popupRef) {
        if (containerRef.contains(e.target as Node) || popupRef.contains(e.target as Node)) {
          return
        }
        const targetEl = e.target as HTMLElement | null
        if (targetEl?.closest?.('.xm-popover-popup, .xm-select-dropdown-portal, [data-date-picker-popover], [data-xm-ignore-click-outside]')) {
          return
        }
        if (targetEl?.tagName === 'INPUT' && (targetEl as HTMLInputElement).type === 'color') {
          return
        }
        const targetDialog = targetEl?.closest?.('[role="dialog"], .xm-dialog-mask, .xm-dialog-card, [data-dialog-root], .pay-gate-modal')
        if (targetDialog) {
          const containerDialog = containerRef.closest?.('[role="dialog"], .xm-dialog-mask, .xm-dialog-card, [data-dialog-root], .pay-gate-modal')
          if (targetDialog !== containerDialog) {
            return
          }
        }
        setOpen(false)
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((triggerType() === 'click' || triggerType() === 'manual') && open() && e.key === 'Escape') {
        setOpen(false)
      }
    }

    const handleFsChange = () => { setFullscreenMount((document.fullscreenElement as HTMLElement) || undefined); scheduleLayoutUpdate(); };
    document.addEventListener('fullscreenchange', handleFsChange);
    document.addEventListener('mousedown', handleDocumentClick, true)
    document.addEventListener('touchstart', handleDocumentClick, { capture: true, passive: true })
    document.addEventListener('keydown', handleKeyDown, true)

    return () => {
      if (rafId !== undefined) {
        cancelAnimationFrame(rafId)
      }
      if (hoverTimer) clearTimeout(hoverTimer)
      document.removeEventListener('fullscreenchange', handleFsChange);
      document.removeEventListener('mousedown', handleDocumentClick, true)
      document.removeEventListener('touchstart', handleDocumentClick, true)
      document.removeEventListener('keydown', handleKeyDown, true)
    }
  })

  return (
    <>
      <div
        ref={containerRef}
        data-xm-popover-trigger
        class={`relative inline-flex ${props.class || ''}`}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {props.children}
      </div>

      <Show when={open()}>
        <Portal mount={props.mount || fullscreenMount()}>
          <div
            ref={popupRef}
            data-xm-click-popover-open={triggerType() === 'click' && open() ? 'true' : undefined}
            style={{
              position: 'fixed',
              top: `${popupTop()}px`,
              left: `${popupLeft()}px`,
              'z-index': xmZVar('popover'),
              'pointer-events': 'auto',
              visibility: popupTop() < 0 ? 'hidden' : 'visible',
              ...(!props.plain && isGlass() ? {
                background: 'rgba(15, 18, 28, 0.52)',
                'backdrop-filter': 'saturate(180%) blur(24px)',
                '-webkit-backdrop-filter': 'saturate(180%) blur(24px)',
                'border-color': 'rgba(255, 255, 255, 0.16)',
                color: '#ffffff',
                '--text-primary': '#ffffff',
                '--text-secondary': 'rgba(255, 255, 255, 0.85)',
                '--text-muted': 'rgba(255, 255, 255, 0.6)',
                '--border': 'rgba(255, 255, 255, 0.14)',
              } : {}),
              ...(props.popupStyle as object),
            }}
            class={`xm-popover-popup drag-ignore overflow-visible ${props.plain ? 'xm-popover-popup-plain max-w-none bg-transparent border-0 shadow-none' : `${props.maxWidth || 'max-w-[min(94vw,440px)]'} bg-[var(--bg-elevated,#ffffff)] border border-[var(--border,#e5e7eb)] rounded-xl shadow-xl`} animate-fade-in text-xs ${props.noPadding ? 'p-0' : 'p-3'} ${props.popupClass || ''}`}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            <style>{`
              .xm-popover-popup {
                --bg-elevated: #ffffff;
                --bg-panel: #ffffff;
                --bg-hover: #f3f4f6;
                --border: rgba(15, 23, 42, 0.08);
                --border-subtle: rgba(15, 23, 42, 0.055);
                --text-primary: #111827;
                --text-secondary: #4b5563;
                --text-muted: #6b7280;
              }
              .xm-popover-arrow {
                background-color: var(--bg-elevated, #ffffff);
                border-color: var(--border, rgba(15, 23, 42, 0.08));
              }
              .xm-popover-popup .xm-popover-arrow {
                background-color: inherit !important;
                border-color: inherit !important;
              }
              .xm-popover-popup-plain,
              .xm-popover-popup.xm-popover-popup-plain {
                background: transparent !important;
                backdrop-filter: none !important;
                -webkit-backdrop-filter: none !important;
                border: 0 !important;
                box-shadow: none !important;
                max-width: none !important;
                overflow: visible !important;
              }
            `}</style>
            {/* 箭头 */}
            <Show when={shouldShowArrow()}>
              <div
                class={`absolute w-[10px] h-[10px] xm-popover-arrow rotate-45 pointer-events-none ${arrowState().className}`}
                style={arrowState().style}
              />
            </Show>

            <div class={`relative z-10 text-left ${props.title ? 'space-y-1.5' : ''}`}>
              <Show when={props.title}>
                <div class="font-600 text-[var(--text-primary)] text-sm pb-1 border-b border-[var(--border,#e5e7eb)]">{props.title}</div>
              </Show>
              <div class="text-[var(--text-secondary)] leading-relaxed select-text" style={{ overflow: 'visible' }}>{props.content}</div>
            </div>
          </div>
        </Portal>
      </Show>
    </>
  );
}
