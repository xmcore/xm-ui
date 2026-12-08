import { JSX } from '../utils/solidCompat';

export interface SheetHandleBarProps {
  /** 自定义外层样式类名 */
  class?: string
  /** 指示条额外样式类名 */
  barClass?: string
  /** 行内样式 */
  style?: JSX.CSSProperties
}

/**
 * 底部弹层顶部拖拽指示条（抖音 / 网易云同款小横杠）
 * 自带 touch-none 防止浏览器原生滚动干扰，供 Dialog / Drawer / Popup / SwipeDismissSheet 共用。
 */
export function SheetHandleBar(props: SheetHandleBarProps) {
  return (
    <div
      class={`xm-dialog-handle-bar xm-sheet-handle w-full flex justify-center items-center pt-3 pb-1.5 shrink-0 select-none cursor-grab active:cursor-grabbing touch-none ${props.class || ''}`}
      style={props.style}
    >
      <div
        class={`w-10 h-1.2 bg-[rgba(142,142,147,0.38)] rounded-full transition-transform active:scale-110 pointer-events-none ${props.barClass || ''}`}
      />
    </div>
  )
}
