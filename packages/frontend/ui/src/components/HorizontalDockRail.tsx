import { JSX, Show, onSettled, onCleanup } from '../utils/solidCompat';
import { useDragToScroll, bindDragToScrollNativeListeners } from '../hooks/useDragToScroll';

/**
 * HorizontalDockRail — 全生态统一横向流滚动选择栏组件
 * 
 * 广泛用于底部/顶部媒体选择、特效切换、画廊胶囊流等场景。
 * 支持鼠标按住任意拖拽滑动（Drag to Scroll）、滚轮自然横向滚动、触底加载更多、紧凑响应式自适应。
 * 严格遵循星码行空零斜杠透明度与单文件 ≤ 300 行规范。
 */

export interface HorizontalDockRailProps {
  /** 栏目标题，如「快捷切换底图」或「快捷切换特效」 */
  title: string
  /** 栏目标题左侧图标，如 i-carbon-switcher */
  icon?: string
  /** 副标题或统计文案，如「(已载入 10 张)」 */
  subtitle?: string
  /** 右侧操作文案，如「查看完整画廊」 */
  actionText?: string
  /** 右侧操作点击回调 */
  onAction?: () => void
  /** 是否正在加载更多 */
  isLoading?: boolean
  /** 是否还有更多项 */
  hasMore?: boolean
  /** 触底加载更多回调 */
  onLoadMore?: () => void
  /** 紧凑模式（针对高度敏感或移动端视口缩小 padding 与高度） */
  compact?: boolean
  /** 自定义容器样式类名 */
  class?: string
  /** 横向滚动列表内容 */
  children: JSX.Element
}

export function HorizontalDockRail(props: HorizontalDockRailProps) {
  let scrollContainerRef!: HTMLDivElement;
  const dragScroll = useDragToScroll(() => scrollContainerRef, { allowDragOnInteractive: true });

  // 关键修复：SolidJS JSX 无法将 onClickCapture 转换为原生捕获阶段监听器
  // 必须通过原生 addEventListener(..., { capture: true }) 才能在事件到达子元素前将其拦截
  onSettled(() => {
    if (!scrollContainerRef) return;
    const unbind = bindDragToScrollNativeListeners(scrollContainerRef, dragScroll);
    onCleanup(unbind);
  });

  // 监听横向滚动：当滑到距离最右端 60px 以内时，自动触发 onLoadMore
  const handleScroll = (e: Event) => {
    const el = e.currentTarget as HTMLElement;
    if (!el || props.isLoading || props.hasMore === false || !props.onLoadMore) return;
    const isNearRight = el.scrollLeft + el.clientWidth >= el.scrollWidth - 60;
    if (isNearRight) {
      props.onLoadMore();
    }
  };

  return (
    <div
      class={`w-full bg-white border border-[var(--border,#e5e7eb)] rounded-xl flex flex-col shadow-xs select-none transition-all duration-200 ${
        props.compact ? 'p-2 gap-1.5' : 'p-2.5 sm:p-3 gap-2'
      } ${props.class || ''}`}
    >
      {/* 顶部标题栏 */}
      <div class="flex items-center justify-between min-h-5 px-0.5">
        <div class="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <Show when={props.icon}>
            <span class={`${props.icon} text-sm text-[var(--brand,#eab308)] shrink-0`} />
          </Show>
          <span class="text-xs font-bold text-slate-800 truncate">{props.title}</span>
          <Show when={props.subtitle}>
            <span class="text-[11px] text-slate-400 truncate hidden sm:inline">
              {props.subtitle}
            </span>
          </Show>
        </div>

        <Show when={props.actionText}>
          <button
            type="button"
            class="text-[11px] sm:text-xs text-[var(--brand,#eab308)] hover:underline flex items-center gap-0.5 font-medium cursor-pointer shrink-0"
            onClick={props.onAction}
          >
            <span>{props.actionText}</span>
            <span class="i-carbon-chevron-right text-xs" />
          </button>
        </Show>
      </div>

      {/* 横向滚动区域（支持鼠标按住自由拖拽抓取滑动，光标 grab -> grabbing） */}
      <div
        ref={(el) => (scrollContainerRef = el)}
        onScroll={handleScroll}
        onMouseDown={dragScroll.onMouseDown}
        onMouseMove={dragScroll.onMouseMove}
        onMouseUp={dragScroll.onMouseUp}
        onMouseLeave={dragScroll.onMouseLeave}
        class={`flex items-center overflow-x-auto scrollbar-thin px-0.5 cursor-grab active:cursor-grabbing select-none ${
          props.compact ? 'gap-2 py-1' : 'gap-2.5 sm:gap-3 py-1.5'
        }`}
      >
        {props.children}

        {/* 触底加载状态 */}
        <Show when={props.isLoading}>
          <div class="shrink-0 aspect-video h-14 sm:h-16 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-1 text-slate-400 animate-pulse">
            <span class="i-carbon-circle-dash text-sm animate-spin text-[var(--brand,#eab308)]" />
            <span class="text-[9px]">加载中...</span>
          </div>
        </Show>

        {/* 触底到底提示 */}
        <Show when={props.hasMore === false}>
          <div class="shrink-0 px-2 text-[10px] text-slate-300 opacity-80 whitespace-nowrap">
            已到尽头
          </div>
        </Show>
      </div>
    </div>
  );
}
