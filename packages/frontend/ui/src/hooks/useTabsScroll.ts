/**
 * useTabsScroll — 全生态通用水平 Tabs / 标签栏人机工学滚动 Hook
 * 沉淀至 @xmcore/ui，赋能标准业务 Tabs 与专业 IDE EditorTabBar
 * 遵循星码行空零 Emoji、纯浅色科技风与单文件 ≤ 300 行死锁规范
 */
import { createSignal } from 'solid-js';
import { onSettled } from '../utils/solidCompat';

export interface UseTabsScrollOptions {
  /** 滚动边缘安全内边距（像素，默认 16px） */
  edgePadding?: number;
  /** 步进滚动距离（像素，默认 160px） */
  stepDistance?: number;
  /** 滚动容器引用获取函数 */
  getContainer: () => HTMLElement | undefined;
}

export function useTabsScroll(options: UseTabsScrollOptions) {
  const [canScrollLeft, setCanScrollLeft] = createSignal(false);
  const [canScrollRight, setCanScrollRight] = createSignal(false);

  const edgePadding = options.edgePadding ?? 16;
  const stepDistance = options.stepDistance ?? 160;

  const updateScrollState = () => {
    const el = options.getContainer();
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 2);
    setCanScrollRight(maxScroll - el.scrollLeft > 2);
  };

  /**
   * 获取 Tab 项的一级包裹容器与相邻兄弟项
   */
  const getTabSurroundings = (targetElement: HTMLElement) => {
    const tabEl = (targetElement.hasAttribute('data-tab-id')
      ? targetElement
      : targetElement.closest('[data-tab-id]') || targetElement) as HTMLElement;

    // 获取在横向 flex 容器中的直接子项 (包含 ContextMenu 包装容器)
    const wrapper = (tabEl.closest('.xm-context-menu-wrapper') as HTMLElement) || tabEl;
    const nextWrapper = wrapper.nextElementSibling as HTMLElement | null;
    const prevWrapper = wrapper.previousElementSibling as HTMLElement | null;

    const nextTabEl = (nextWrapper?.querySelector('[data-tab-id]') as HTMLElement | null) || nextWrapper;
    const prevTabEl = (prevWrapper?.querySelector('[data-tab-id]') as HTMLElement | null) || prevWrapper;

    return { tabEl, nextTabEl, prevTabEl };
  };

  /**
   * 人机工学边缘完整露出算法：
   * 1. 当点击靠近右侧边缘的项时：
   *    - 若右侧存在下一项，将下一项完整露在可见区域内，方便用户连贯点击下一项；
   *    - 若已是最后一项，直接滚至最右端彻底露全当前项。
   * 2. 当点击靠近左侧边缘的项时：
   *    - 若左侧存在上一项，将上一项完整露在可见区域内，方便用户连贯点击上一项；
   *    - 若已是第一项，直接滚至最左端彻底露全当前项。
   * 采用绝对目标位置 scrollTo 计算，避免相对 scrollBy 连击叠加错位。
   */
  const scrollToItem = (targetElement: HTMLElement | null | undefined, behavior: ScrollBehavior = 'smooth') => {
    if (!targetElement) return;
    const container = options.getContainer();
    if (!container || container.clientWidth === 0) return;

    const { tabEl, nextTabEl, prevTabEl } = getTabSurroundings(targetElement);

    const cRect = container.getBoundingClientRect();
    const tRect = tabEl.getBoundingClientRect();

    const maxScrollLeft = container.scrollWidth - container.clientWidth;
    if (maxScrollLeft <= 0) return;

    const currentScroll = container.scrollLeft;
    const tabAbsoluteLeft = currentScroll + (tRect.left - cRect.left);
    const tabAbsoluteRight = tabAbsoluteLeft + tRect.width;

    const viewLeft = currentScroll;
    const viewRight = currentScroll + container.clientWidth;

    // ─── 判定 1：向右展开露出下一项 ───
    if (nextTabEl) {
      const nextRect = nextTabEl.getBoundingClientRect();
      const nextAbsoluteRight = currentScroll + (nextRect.right - cRect.left);

      // 下一项没有完全在视口内，或当前项已靠近右侧边缘 60px
      if (nextAbsoluteRight > viewRight - edgePadding || tabAbsoluteRight > viewRight - 60) {
        let targetScroll = nextAbsoluteRight + edgePadding - container.clientWidth;
        // 容器放不下两项时，优先保当前点击项
        if (targetScroll > tabAbsoluteLeft - edgePadding) {
          targetScroll = Math.max(0, tabAbsoluteLeft - edgePadding);
        }
        targetScroll = Math.max(0, Math.min(maxScrollLeft, targetScroll));
        container.scrollTo({ left: targetScroll, behavior });
        requestAnimationFrame(updateScrollState);
        return;
      }
    } else {
      // 当前项已是列表最后一项，直接对齐最右端
      if (tabAbsoluteRight > viewRight - edgePadding) {
        container.scrollTo({ left: maxScrollLeft, behavior });
        requestAnimationFrame(updateScrollState);
        return;
      }
    }

    // ─── 判定 2：向左展开露出上一项 ───
    if (prevTabEl) {
      const prevRect = prevTabEl.getBoundingClientRect();
      const prevAbsoluteLeft = currentScroll + (prevRect.left - cRect.left);

      // 上一项没有完全在视口内，或当前项已靠近左侧边缘 60px
      if (prevAbsoluteLeft < viewLeft + edgePadding || tabAbsoluteLeft < viewLeft + 60) {
        let targetScroll = prevAbsoluteLeft - edgePadding;
        targetScroll = Math.max(0, Math.min(maxScrollLeft, targetScroll));
        container.scrollTo({ left: targetScroll, behavior });
        requestAnimationFrame(updateScrollState);
        return;
      }
    } else {
      // 当前项已是列表第一项，直接对齐最左端
      if (tabAbsoluteLeft < viewLeft + edgePadding) {
        container.scrollTo({ left: 0, behavior });
        requestAnimationFrame(updateScrollState);
        return;
      }
    }

    // ─── 判定 3：兜底当前项自身完整露出 ───
    if (tabAbsoluteRight > viewRight - edgePadding) {
      const targetScroll = Math.min(maxScrollLeft, tabAbsoluteRight + edgePadding - container.clientWidth);
      container.scrollTo({ left: targetScroll, behavior });
    } else if (tabAbsoluteLeft < viewLeft + edgePadding) {
      const targetScroll = Math.max(0, tabAbsoluteLeft - edgePadding);
      container.scrollTo({ left: targetScroll, behavior });
    }

    requestAnimationFrame(updateScrollState);
  };

  /**
   * 居中滚动当前项
   */
  const scrollToItemCenter = (targetElement: HTMLElement | null | undefined, behavior: ScrollBehavior = 'smooth') => {
    if (!targetElement) return;
    const container = options.getContainer();
    if (!container || container.clientWidth === 0) return;

    const cRect = container.getBoundingClientRect();
    const tRect = targetElement.getBoundingClientRect();
    const targetScrollLeft =
      container.scrollLeft + (tRect.left - cRect.left) - container.clientWidth / 2 + tRect.width / 2;

    container.scrollTo({
      left: Math.max(0, targetScrollLeft),
      behavior,
    });
    requestAnimationFrame(updateScrollState);
  };

  const scrollByDelta = (delta: number, behavior: ScrollBehavior = 'smooth') => {
    const container = options.getContainer();
    if (!container) return;
    container.scrollBy({ left: delta, behavior });
    requestAnimationFrame(updateScrollState);
  };

  /**
   * 点击右侧小箭头向右翻页：
   * 将当前激活项整整齐齐靠在视口最左侧，把右侧最大化的新 Tab 内容完整展露出来；
   * 若激活项已在最左侧或未提供，则向右平滑推进一整屏宽度。
   */
  const scrollRightStep = (activeElement?: HTMLElement | null) => {
    const container = options.getContainer();
    if (!container) return;
    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 0) return;

    if (activeElement) {
      const cRect = container.getBoundingClientRect();
      const aRect = activeElement.getBoundingClientRect();
      const currentScroll = container.scrollLeft;
      const activeAbsoluteLeft = currentScroll + (aRect.left - cRect.left);

      const alignLeftTarget = Math.max(0, Math.min(maxScroll, activeAbsoluteLeft - edgePadding));
      if (Math.abs(alignLeftTarget - currentScroll) > 10) {
        container.scrollTo({ left: alignLeftTarget, behavior: 'smooth' });
        requestAnimationFrame(updateScrollState);
        return;
      }
    }

    const pageScroll = Math.min(maxScroll, container.scrollLeft + Math.max(100, container.clientWidth - 40));
    container.scrollTo({ left: pageScroll, behavior: 'smooth' });
    requestAnimationFrame(updateScrollState);
  };

  /**
   * 点击左侧小箭头向左翻页：
   * 将当前激活项整整齐齐靠在视口最右侧，把左侧最大化的前置 Tab 内容完整展露出来；
   * 若激活项已在最右侧或未提供，则向左平滑推进一整屏宽度。
   */
  const scrollLeftStep = (activeElement?: HTMLElement | null) => {
    const container = options.getContainer();
    if (!container) return;
    const maxScroll = container.scrollWidth - container.clientWidth;
    if (maxScroll <= 0) return;

    if (activeElement) {
      const cRect = container.getBoundingClientRect();
      const aRect = activeElement.getBoundingClientRect();
      const currentScroll = container.scrollLeft;
      const activeAbsoluteRight = currentScroll + (aRect.right - cRect.left);

      const alignRightTarget = Math.max(0, Math.min(maxScroll, activeAbsoluteRight + edgePadding - container.clientWidth));
      if (Math.abs(alignRightTarget - currentScroll) > 10) {
        container.scrollTo({ left: alignRightTarget, behavior: 'smooth' });
        requestAnimationFrame(updateScrollState);
        return;
      }
    }

    const pageScroll = Math.max(0, container.scrollLeft - Math.max(100, container.clientWidth - 40));
    container.scrollTo({ left: pageScroll, behavior: 'smooth' });
    requestAnimationFrame(updateScrollState);
  };

  /**
   * 滚轮垂直手势转换为水平滑动
   */
  const handleWheel = (e: WheelEvent) => {
    const container = options.getContainer();
    if (!container) return;
    if (e.deltaY !== 0 && container.scrollWidth > container.clientWidth) {
      container.scrollLeft += e.deltaY;
      e.preventDefault();
      updateScrollState();
    }
  };

  onSettled(() => {
    const container = options.getContainer();
    if (!container) return;

    updateScrollState();
    const onScroll = () => updateScrollState();
    container.addEventListener('scroll', onScroll, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => updateScrollState());
      ro.observe(container);
    }

    return () => {
      container.removeEventListener('scroll', onScroll);
      ro?.disconnect();
    };
  });

  return {
    canScrollLeft,
    canScrollRight,
    scrollToItem,
    scrollToItemCenter,
    scrollLeftStep,
    scrollRightStep,
    scrollByDelta,
    handleWheel,
    updateScrollState,
  };
}
