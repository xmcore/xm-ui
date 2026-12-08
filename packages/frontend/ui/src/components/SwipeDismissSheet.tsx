import { JSX, Show } from '../utils/solidCompat';
import { useSheetSwipeDismiss } from '../hooks/useSheetSwipeDismiss';

export interface SheetHandleBarProps {
  class?: string
}

/**
 * 底部弹层顶部拖拽指示条零件
 */
export function SheetHandleBar(props: SheetHandleBarProps) {
  return (
    <div
      class={`xm-dialog-handle-bar xm-sheet-handle w-full flex justify-center items-center pt-3 pb-1.5 shrink-0 select-none cursor-grab active:cursor-grabbing touch-none ${props.class || ''}`}
    >
      <div class="w-10 h-1.2 bg-[rgba(142,142,147,0.38)] rounded-full transition-transform active:scale-110 pointer-events-none" />
    </div>
  )
}

export interface SwipeDismissSheetProps {
  /** 是否启用下拉手势（默认 true） */
  enabled?: boolean
  /** 是否允许下拉关闭（false 时保留橡皮筋阻尼回弹，默认 true） */
  dismissible?: boolean
  /** 是否显示顶部拖拽指示条（默认 true） */
  showHandleBar?: boolean
  /** 向上推拽最大拉伸（px），贴底弹层默认 0 */
  maxUpStretch?: number
  /** 下拉关闭回调 */
  onDismiss: () => void
  /** 面板容器类名 */
  class?: string
  /** 面板容器内联样式 */
  style?: JSX.CSSProperties
  /** 遮罩透明度变化透出（供外层自定义遮罩联动） */
  children: JSX.Element | ((ctx: { maskOpacity: () => number; isDragging: () => boolean }) => JSX.Element)
}

/**
 * 通用底部弹层手势容器零件（抖音 / 网易云同款阻尼弹性惯性下滑关闭）
 * 支持头部手柄与内容区滚动到顶无缝接管，兼容触屏与桌面小窗口鼠标拖拽。
 */
export function SwipeDismissSheet(props: SwipeDismissSheetProps) {
  const swipe = useSheetSwipeDismiss({
    enabled: () => props.enabled !== false,
    dismissible: () => props.dismissible !== false,
    maxUpStretch: props.maxUpStretch ?? 0,
    onDismiss: () => props.onDismiss(),
  })

  return (
    <div
      ref={swipe.bindContainer}
      onClick={(e) => e.stopPropagation()}
      onPointerDown={swipe.handlePointerStart}
      onPointerMove={swipe.handlePointerMove}
      onPointerUp={swipe.handlePointerEnd}
      onPointerCancel={swipe.handlePointerCancel}
      class={[
        'xm-swipe-sheet flex flex-col w-full overflow-hidden pywebview-no-drag bg-[var(--bg-elevated,#ffffff)] border-t border-[var(--border,#e5e7eb)] rounded-t-2xl shadow-2xl',
        { 'select-none': swipe.isDraggingTouch() },
        props.class || '',
      ]}
      style={{
        transform: `translateY(${swipe.touchOffset()}px)`,
        transition: swipe.isClosingAnimation()
          ? `transform ${swipe.closingDurationMs()}ms cubic-bezier(0.22, 1, 0.36, 1)`
          : 'none',
        ...props.style,
      }}
    >
      <Show when={props.showHandleBar !== false}>
        <SheetHandleBar />
      </Show>
      {typeof props.children === 'function'
        ? props.children({ maskOpacity: swipe.maskOpacity, isDragging: swipe.isDraggingTouch })
        : props.children}
    </div>
  )
}
