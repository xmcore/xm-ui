/**
 * ScrollRail.tsx — 全生态统一横向滚动轨道核心底座组件
 * 
 * 核心能力：
 * 1. 鼠标按住左右自由拖拽平移（Grab & Drag to Scroll，带 >4px 阈值防误触拦截）
 * 2. 左右方向步进翻页按钮（点击自动平滑向左/向右滑动，自适应显示/禁用）
 * 3. 滚动条完全隐藏/剔除（hideScrollbar）
 * 4. 纯净插槽（Slot / Children）与数据驱动（items + renderItem）双模兼容
 * 
 * 沉淀至 @xmcore/ui，支撑全生态 Tabs、EditorTabBar、曲目列表、媒体轨道等场景通用复用
 * 单文件严格死锁 ≤ 300 行规范，遵循星码行空零 Emoji、纯浅色/通透微光与 SolidJS 2.0 准则
 */
import { JSX, Show, For, onSettled, createSignal, createMemo } from '../utils/solidCompat';
import { useDragToScroll, bindDragToScrollNativeListeners } from '../hooks/useDragToScroll';

export interface ScrollRailProps<T = any> {
  /** 插槽子元素（Slot 模式：任意卡片、Tab 按钮等） */
  children?: JSX.Element;
  /** 数据驱动模式：列表数据 */
  items?: T[];
  /** 数据驱动模式：渲染函数 */
  renderItem?: (item: T, index: number) => JSX.Element;
  /** 左右步进箭头显示策略：'auto' (溢出时悬浮/显示) | 'always' (总是显示) | 'never' (从不显示)，默认 'auto' */
  showArrows?: 'auto' | 'always' | 'never';
  /** 箭头按钮排布位置：'overlay' (悬浮浮层覆盖于边缘) | 'inline' (并列置于两端)，默认 'overlay' */
  arrowPlacement?: 'overlay' | 'inline';
  /** 箭头视觉风格主题：'dark' (暗色半透明，适合多媒体全屏/3D舞台) | 'light' (纯白浅色微投影，适合默认浅色主题) | 'ghost' (极简微光)，默认 'light' */
  arrowVariant?: 'dark' | 'light' | 'ghost';
  /** 是否隐藏浏览器原生滚动条，默认 true */
  hideScrollbar?: boolean;
  /** 单次点击左右箭头平滑步进距离（像素），默认 220 */
  stepDistance?: number;
  /** 列表项排列间距 class，默认 'gap-2' */
  gap?: string;
  /** 外层宿主容器 class */
  class?: string;
  /** 横向滚动容器 class */
  scrollClass?: string;
  /** 滚动内容内层容器 class */
  contentClass?: string;
  /** 暴露滚动容器 DOM 引用 */
  ref?: (el: HTMLDivElement) => void;
}

export function ScrollRail<T = any>(props: ScrollRailProps<T>) {
  let scrollContainerEl!: HTMLDivElement;

  const [canScrollLeft, setCanScrollLeft] = createSignal(false);
  const [canScrollRight, setCanScrollRight] = createSignal(false);

  const hideScrollbar = () => props.hideScrollbar !== false;
  const showArrows = () => props.showArrows || 'auto';
  const placement = () => props.arrowPlacement || 'overlay';
  const variant = () => props.arrowVariant || 'light';
  const step = () => props.stepDistance || 220;

  // 1. 鼠标按住拖拽滚动核心交互 Hook
  const dragScroll = useDragToScroll(() => scrollContainerEl, { allowDragOnInteractive: true });

  // 2. 更新可滚动状态与左右箭头启闭
  const updateScrollState = () => {
    if (!scrollContainerEl) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerEl;
    const maxScroll = scrollWidth - clientWidth;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(maxScroll - scrollLeft > 4);
  };

  // 3. 点击左右小箭头自动平滑左右滑动
  const handleScrollLeft = (e: MouseEvent) => {
    e.stopPropagation();
    if (!scrollContainerEl) return;
    const target = Math.max(0, scrollContainerEl.scrollLeft - step());
    scrollContainerEl.scrollTo({ left: target, behavior: 'smooth' });
    requestAnimationFrame(updateScrollState);
  };

  const handleScrollRight = (e: MouseEvent) => {
    e.stopPropagation();
    if (!scrollContainerEl) return;
    const maxScroll = scrollContainerEl.scrollWidth - scrollContainerEl.clientWidth;
    const target = Math.min(maxScroll, scrollContainerEl.scrollLeft + step());
    scrollContainerEl.scrollTo({ left: target, behavior: 'smooth' });
    requestAnimationFrame(updateScrollState);
  };

  // 4. 原生事件绑定与拖拽点击保护
  onSettled(() => {
    let unbindDragNative: (() => void) | undefined;
    if (scrollContainerEl) {
      if (typeof props.ref === 'function') props.ref(scrollContainerEl);
      unbindDragNative = bindDragToScrollNativeListeners(scrollContainerEl, dragScroll);
      updateScrollState();
    }

    const onScroll = () => updateScrollState();
    scrollContainerEl?.addEventListener('scroll', onScroll, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && scrollContainerEl) {
      ro = new ResizeObserver(() => updateScrollState());
      ro.observe(scrollContainerEl);
    }

    return () => {
      unbindDragNative?.();
      if (scrollContainerEl) {
        scrollContainerEl.removeEventListener('scroll', onScroll);
      }
      ro?.disconnect();
    };
  });

  // 箭头样式映射
  const arrowBtnBaseClass = createMemo(() => {
    const v = variant();
    if (v === 'dark') {
      return 'w-7 h-7 rounded-full flex items-center justify-center bg-[rgba(0,0,0,0.55)] hover:bg-[rgba(0,0,0,0.85)] text-white border border-[rgba(255,255,255,0.18)] shadow-lg backdrop-blur-md transition-all cursor-pointer select-none';
    }
    if (v === 'ghost') {
      return 'w-6 h-6 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer select-none';
    }
    return 'w-7 h-7 rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.9)] hover:bg-white text-slate-700 hover:text-slate-900 border border-[rgba(226,232,240,0.8)] shadow-sm transition-all cursor-pointer select-none';
  });

  const shouldRenderLeftArrow = () => {
    const s = showArrows();
    if (s === 'never') return false;
    if (s === 'always') return true;
    return canScrollLeft();
  };

  const shouldRenderRightArrow = () => {
    const s = showArrows();
    if (s === 'never') return false;
    if (s === 'always') return true;
    return canScrollRight();
  };

  return (
    <div
      class={`xm-scroll-rail-root group relative flex items-center ${props.class?.includes('w-fit') || props.class?.includes('w-auto') ? '' : 'w-full'} min-w-0 select-none ${props.class || ''}`}
    >
      <style>{`
        .xm-scroll-rail-viewport.xm-scrollbar-hide {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        .xm-scroll-rail-viewport.xm-scrollbar-hide::-webkit-scrollbar,
        .xm-scroll-rail-viewport.xm-scrollbar-hide::-webkit-scrollbar-button,
        .xm-scroll-rail-viewport.xm-scrollbar-hide::-webkit-scrollbar-thumb,
        .xm-scroll-rail-viewport.xm-scrollbar-hide::-webkit-scrollbar-track,
        .xm-scroll-rail-viewport.xm-scrollbar-hide::-webkit-scrollbar-corner {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
      `}</style>
      {/* ─── 左步进翻页按钮 ─── */}
      <Show when={shouldRenderLeftArrow()}>
        <div
          class={
            placement() === 'overlay'
              ? 'absolute left-1 z-20 flex items-center pointer-events-auto transition-opacity'
              : 'shrink-0 mr-1 z-10 flex items-center'
          }
        >
          <button
            type="button"
            data-no-drag-scroll=""
            class={arrowBtnBaseClass()}
            onClick={handleScrollLeft}
            title="向左滑动"
            aria-label="向左滑动"
          >
            <span class="i-carbon-chevron-left text-sm" />
          </button>
        </div>
      </Show>

      {/* ─── 核心可拖拽横向滚动视口容器 ─── */}
      <div
        ref={(el) => (scrollContainerEl = el)}
        class={`xm-scroll-rail-viewport w-full min-w-0 flex-1 overflow-x-auto overflow-y-hidden cursor-grab active:cursor-grabbing select-none ${
          hideScrollbar()
            ? 'xm-scrollbar-hide [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden'
            : ''
        } ${props.scrollClass || ''}`}
        style={{
          'scrollbar-width': hideScrollbar() ? 'none' : 'auto',
          '-ms-overflow-style': hideScrollbar() ? 'none' : 'auto',
          'touch-action': 'pan-x',
          '-webkit-overflow-scrolling': 'touch',
        }}
        onMouseDown={dragScroll.onMouseDown}
        onMouseMove={dragScroll.onMouseMove}
        onMouseUp={dragScroll.onMouseUp}
        onMouseLeave={dragScroll.onMouseLeave}
      >
        <div
          class={`flex items-center min-w-max py-0.5 ${props.gap || 'gap-2'} ${props.contentClass || ''}`}
        >
          {/* Slot 插槽模式 */}
          <Show when={props.children}>
            {props.children}
          </Show>

          {/* 数据驱动模式：支持 Solid 2.0 稳定键控比对，消除 UNSTABLE_LIST_IDENTITY */}
          <Show when={props.items && props.renderItem}>
            <For each={props.items} keyed={(item: any) => (item && typeof item === 'object' ? (item.id ?? item.key ?? item) : item)}>
              {(item, index) => {
                const itemVal = typeof item === 'function' ? (item as any)() : item;
                const indexVal = typeof index === 'function' ? (index as any)() : index;
                return props.renderItem!(itemVal, indexVal);
              }}
            </For>
          </Show>
        </div>
      </div>

      {/* ─── 右步进翻页按钮 ─── */}
      <Show when={shouldRenderRightArrow()}>
        <div
          class={
            placement() === 'overlay'
              ? 'absolute right-1 z-20 flex items-center pointer-events-auto transition-opacity'
              : 'shrink-0 ml-1 z-10 flex items-center'
          }
        >
          <button
            type="button"
            data-no-drag-scroll=""
            class={arrowBtnBaseClass()}
            onClick={handleScrollRight}
            title="向右滑动"
            aria-label="向右滑动"
          >
            <span class="i-carbon-chevron-right text-sm" />
          </button>
        </div>
      </Show>
    </div>
  );
}

export default ScrollRail;
