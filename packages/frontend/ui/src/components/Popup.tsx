import { xmZVar } from '@xmcore/tokens';
import { onCleanup, JSX, Show, merge, Portal, createTrackedEffect } from '../utils/solidCompat';
import { useSheetSwipeDismiss } from '../hooks/useSheetSwipeDismiss';
import { SheetHandleBar } from './SwipeDismissSheet';

export interface PopupProps {
  open: boolean
  onClose: () => void
  /** 弹出位置：top | bottom | left | right | center */
  placement?: 'top' | 'bottom' | 'left' | 'right' | 'center'
  children?: JSX.Element
  /** 是否支持点击遮罩关闭 */
  maskClosable?: boolean
  /** 是否显示圆角 */
  round?: boolean
  /** 是否显示关闭图标 */
  closeable?: boolean
  /** 底部弹出时是否启用全区域下滑阻尼惯性关闭（默认 true） */
  swipeToClose?: boolean
  /** 底部弹出时是否显示顶部拖拽指示条（默认 false） */
  showHandleBar?: boolean
  /** 弹出层容器的自定义类名 */
  class?: string
  /** 弹出层容器的自定义内联样式，可用于覆盖 width/height 等 */
  style?: JSX.CSSProperties
}

export function Popup(rawProps: PopupProps) {
  const props = merge({ placement: 'bottom', maskClosable: true, round: true, closeable: false, swipeToClose: true, showHandleBar: false }, rawProps)

  createTrackedEffect(() => {
    if (props.open) {
      document.body.style.overflow = 'hidden'
      const handler = (e: KeyboardEvent) => {
        if (e.key === 'Escape' && props.maskClosable) props.onClose()
      }
      window.addEventListener('keydown', handler)
      onCleanup(() => {
        document.body.style.overflow = ''
        window.removeEventListener('keydown', handler)
      })
    }
  })

  const isBottomSwipe = () => props.placement === 'bottom' && props.swipeToClose !== false
  const swipe = useSheetSwipeDismiss({
    enabled: isBottomSwipe,
    onDismiss: () => props.onClose(),
  })

  const isAnimatingSwipe = () => swipe.isDraggingTouch() || swipe.touchOffset() !== 0 || swipe.isClosingAnimation()

  return (
    <Portal>
      <Show when={props.open}>
        <div class="fixed inset-0 flex pywebview-no-drag" style={{ 'z-index': typeof xmZVar === 'function' ? xmZVar('modal') : 1000 }}>
          <div
            class="absolute inset-0 bg-[rgba(0,0,0,0.6)] backdrop-blur-sm xm-popup-fade-in pywebview-no-drag outline-none border-none transition-opacity duration-200"
            style={{ opacity: isBottomSwipe() ? swipe.maskOpacity() : 1 }}
            onClick={() => props.maskClosable && props.onClose()}
          />
          <div
            ref={(el) => swipe.bindContainer(isBottomSwipe() ? el : null)}
            onPointerDown={(e) => { if (isBottomSwipe()) swipe.handlePointerStart(e) }}
            onPointerMove={(e) => { if (isBottomSwipe()) swipe.handlePointerMove(e) }}
            onPointerUp={(e) => { if (isBottomSwipe()) swipe.handlePointerEnd(e) }}
            onPointerCancel={(e) => { if (isBottomSwipe()) swipe.handlePointerCancel(e) }}
            class={[
              `absolute flex flex-col bg-[var(--bg-elevated,#fff)] shadow-2xl pywebview-no-drag outline-none border-none ${props.class || ''}`,
              {
                'select-none': isBottomSwipe() && swipe.isDraggingTouch(),
                'inset-x-0 bottom-0': props.placement === 'bottom',
                'xm-popup-slide-up': props.placement === 'bottom' && !isAnimatingSwipe(),
                'rounded-t-3xl': props.placement === 'bottom' && props.round,
                'inset-x-0 top-0 xm-popup-slide-down': props.placement === 'top',
                'rounded-b-3xl': props.placement === 'top' && props.round,
                'inset-y-0 left-0 xm-popup-slide-right': props.placement === 'left',
                'rounded-r-3xl': props.placement === 'left' && props.round,
                'inset-y-0 right-0 xm-popup-slide-left': props.placement === 'right',
                'rounded-l-3xl': props.placement === 'right' && props.round,
                'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 xm-popup-zoom-in': props.placement === 'center',
                'rounded-2xl': props.placement === 'center' && props.round,
              },
            ]}
            style={{
              'max-height': props.placement === 'bottom' || props.placement === 'top' ? '90vh' : 'auto',
              'max-width': props.placement === 'left' || props.placement === 'right' ? '90vw' : 'auto',
              ...(isBottomSwipe() && isAnimatingSwipe()
                ? {
                    transform: `translateY(${swipe.touchOffset()}px)`,
                    transition: swipe.isClosingAnimation()
                      ? `transform ${swipe.closingDurationMs()}ms cubic-bezier(0.22, 1, 0.36, 1)`
                      : 'none',
                  }
                : {}),
              ...props.style,
            }}
          >
            <Show when={isBottomSwipe() && props.showHandleBar}>
              <SheetHandleBar />
            </Show>
            <Show when={props.closeable}>
              <button
                class="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center bg-[var(--bg-hover)] hover:bg-[var(--bg-active)] transition-colors z-20 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                onClick={() => props.onClose()}
              >
                <span class="i-carbon-close text-lg" />
              </button>
            </Show>
            {props.children}
          </div>
        </div>
      </Show>
    </Portal>
  )
}

// 抽取到全局注入，避免在 Show 内反复挂载引发样式重计算导致闪烁
const popupStyles = `
  .xm-popup-fade-in { animation: xmPopupFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .xm-popup-slide-up { animation: xmPopupSlideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .xm-popup-slide-down { animation: xmPopupSlideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .xm-popup-slide-left { animation: xmPopupSlideLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .xm-popup-slide-right { animation: xmPopupSlideRight 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
  .xm-popup-zoom-in { animation: xmPopupZoomIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }

  @keyframes xmPopupFadeIn { from { opacity: 0; } to { opacity: 1; } }
  @keyframes xmPopupSlideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
  @keyframes xmPopupSlideDown { from { transform: translateY(-100%); } to { transform: translateY(0); } }
  @keyframes xmPopupSlideLeft { from { transform: translateX(100%); } to { transform: translateX(0); } }
  @keyframes xmPopupSlideRight { from { transform: translateX(-100%); } to { transform: translateX(0); } }
  @keyframes xmPopupZoomIn { from { opacity: 0; transform: translate(-50%, -50%) scale(0.95); } to { opacity: 1; transform: translate(-50%, -50%) scale(1); } }
`;

if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.innerHTML = popupStyles;
  document.head.appendChild(style);
}
