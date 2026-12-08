import { Accessor } from '../utils/solidCompat';
import { useSheetSwipeDismiss } from '../hooks/useSheetSwipeDismiss';

/** sheet=true → 底部抽屉；false → 屏幕居中卡片 */
export function getContainerClass(
  fullScreen?: boolean,
  localFullScreen?: boolean,
  sheet?: boolean,
) {
  return (fullScreen || localFullScreen)
    ? 'min-h-0 flex-col items-stretch p-0'
    : sheet
    ? 'items-end justify-center p-0'
    : 'items-center justify-center p-4'
}

export function getDialogClass(
  fullScreen?: boolean,
  localFullScreen?: boolean,
  sheet?: boolean,
) {
  return (fullScreen || localFullScreen)
    ? 'min-h-0 max-h-full flex-1 rounded-none border-0 max-w-none !pb-0'
    : sheet
    ? 'rounded-t-2xl rounded-b-none mx-0 max-w-none border-x-0 border-b-0 border-t border-[var(--border,#e5e7eb)] max-h-[85vh]'
    : 'rounded-xl'
}

/** 解析是否走底部抽屉（placement 优先，默认保持历史 auto 行为） */
export function resolveDialogSheetMode(opts: {
  isMobile: boolean
  fullScreen?: boolean
  localFullScreen?: boolean
  placement?: 'auto' | 'center' | 'bottom'
}): boolean {
  if (opts.fullScreen || opts.localFullScreen) return false
  if (opts.placement === 'center') return false
  if (opts.placement === 'bottom') return true
  return !!opts.isMobile
}

interface UseDialogTouchCloseProps {
  isMobile: Accessor<boolean>
  isFullScreen?: () => boolean
  dismissible?: () => boolean
  safeClose: () => void
}

/**
 * 全端丝滑 BottomSheet 下拉手势封装（底层委托全局零件 `useSheetSwipeDismiss`）
 * 保留既有返回签名兼容 Dialog / Drawer，同时补充 `bindContainer` 与动态惯性时长 `closingDurationMs`。
 */
export function useDialogTouchClose(props: UseDialogTouchCloseProps) {
  const swipe = useSheetSwipeDismiss({
    enabled: () => props.isMobile(),
    isFullScreen: props.isFullScreen,
    dismissible: props.dismissible,
    maxUpStretch: 0,
    onDismiss: () => props.safeClose(),
  })

  return {
    touchOffset: swipe.touchOffset,
    isDraggingTouch: swipe.isDraggingTouch,
    isClosingAnimation: swipe.isClosingAnimation,
    closingDurationMs: swipe.closingDurationMs,
    maskOpacity: swipe.maskOpacity,
    bindContainer: swipe.bindContainer,
    handleTouchStart: swipe.handlePointerStart,
    handleTouchMove: swipe.handlePointerMove,
    handleTouchEnd: swipe.handlePointerEnd,
    handleTouchCancel: swipe.handlePointerCancel,
    handlePointerStart: swipe.handlePointerStart,
    handlePointerMove: swipe.handlePointerMove,
    handlePointerEnd: swipe.handlePointerEnd,
    handlePointerCancel: swipe.handlePointerCancel,
  }
}
