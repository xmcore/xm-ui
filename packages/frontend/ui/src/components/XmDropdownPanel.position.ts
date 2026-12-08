import { createSignal, createMemo, createEffect, onSettled, type JSX, type Accessor, createTrackedEffect } from '../utils/solidCompat';
import type { XmDropdownPanelProps } from './XmDropdownPanel';

/**
 * 估算或精确测量下拉面板的渲染宽度
 */
export function getPanelWidth(panelRef?: HTMLElement, panelClass?: string): number {
  if (panelRef && panelRef.offsetWidth > 0) return panelRef.offsetWidth;
  const cls = panelClass || '';
  const matchW = cls.match(/\bw-(\d+)\b/);
  if (matchW) {
    const n = parseInt(matchW[1], 10);
    if (!isNaN(n)) return n * 4;
  }
  const matchPx = cls.match(/\bw-\[(\d+)px\]/);
  if (matchPx) {
    const px = parseInt(matchPx[1], 10);
    if (!isNaN(px)) return px;
  }
  return 288;
}

/**
 * 递归计算最近的容器（Dialog / Drawer / 裁剪容器）与视口边界
 */
export function getBoundaryRect(el: HTMLElement): { left: number; right: number } {
  let minLeft = 8;
  let maxRight = (typeof window !== 'undefined' ? window.innerWidth : 1024) - 8;

  // 1. 查找最近的模态弹窗 / 抽屉 / 遮罩容器
  const dialogOrDrawer = el.closest(
    '.xm-dialog-card, [role="dialog"], .xm-drawer-content, .xm-dialog-window, .modal-content, .ant-modal-content'
  );
  if (dialogOrDrawer) {
    const dRect = dialogOrDrawer.getBoundingClientRect();
    if (dRect.width > 0) {
      minLeft = Math.max(minLeft, dRect.left + 8);
      maxRight = Math.min(maxRight, dRect.right - 8);
    }
  }

  // 2. 快速查找显式声明了裁剪/滚动的直接祖先容器（使用选择器匹配避免逐层 computedStyle 引发 46ms 强制同步回流）
  const scrollParent = el.closest<HTMLElement>(
    '.overflow-hidden, .overflow-auto, .overflow-x-auto, .overflow-x-hidden, .overflow-scroll, [data-scroll-container]'
  );
  if (scrollParent && scrollParent !== document.body && scrollParent !== document.documentElement) {
    const cRect = scrollParent.getBoundingClientRect();
    if (cRect.width > 0) {
      minLeft = Math.max(minLeft, cRect.left + 8);
      maxRight = Math.min(maxRight, cRect.right - 8);
    }
  }

  return { left: minLeft, right: maxRight };
}

export interface UseDropdownPlacementOptions {
  props: XmDropdownPanelProps;
  isOpen: Accessor<boolean>;
  getContainerRef: () => HTMLElement | undefined;
  getPanelRef: () => HTMLElement | undefined;
}

/**
 * 下拉面板智能边界避让、自动翻转与小三角居中挂钩
 */
export function useDropdownPlacement(options: UseDropdownPlacementOptions) {
  const { props, isOpen, getContainerRef, getPanelRef } = options;

  const [autoFlippedAlign, setAutoFlippedAlign] = createSignal<'left' | 'right' | 'center' | null>(null);
  const [panelShiftX, setPanelShiftX] = createSignal<number>(0);
  const [computedArrowOffset, setComputedArrowOffset] = createSignal<number | null>(null);

  const updateSmartPlacement = () => {
    const containerRef = getContainerRef();
    if (props.autoAvoidOverflow === false || !isOpen() || typeof window === 'undefined' || !containerRef) {
      setAutoFlippedAlign(null);
      setPanelShiftX(0);
      setComputedArrowOffset(null);
      return;
    }

    const triggerRect = containerRef.getBoundingClientRect();
    if (!triggerRect.width && !triggerRect.height) return;

    const boundary = getBoundaryRect(containerRef);
    const panelW = getPanelWidth(getPanelRef(), props.panelClass);
    const desired = props.align || 'left';

    let chosenAlign: 'left' | 'right' | 'center' = desired;

    // 1. 根据边界与剩余可用空间智能判定是否翻转 (Flip)
    if (desired === 'left') {
      const overflowRight = (triggerRect.left + panelW) - boundary.right;
      if (overflowRight > 0) {
        const spaceOnLeft = triggerRect.right - boundary.left;
        const spaceOnRight = boundary.right - triggerRect.left;
        if (spaceOnLeft >= panelW || spaceOnLeft > spaceOnRight) {
          chosenAlign = 'right';
        }
      }
    } else if (desired === 'right') {
      const overflowLeft = boundary.left - (triggerRect.right - panelW);
      if (overflowLeft > 0) {
        const spaceOnRight = boundary.right - triggerRect.left;
        const spaceOnLeft = triggerRect.right - boundary.left;
        if (spaceOnRight >= panelW || spaceOnRight > spaceOnLeft) {
          chosenAlign = 'left';
        }
      }
    } else if (desired === 'center') {
      const triggerCenter = triggerRect.left + triggerRect.width / 2;
      const pLeft = triggerCenter - panelW / 2;
      const pRight = triggerCenter + panelW / 2;
      if (pRight > boundary.right && pLeft >= boundary.left) {
        chosenAlign = 'right';
      } else if (pLeft < boundary.left && pRight <= boundary.right) {
        chosenAlign = 'left';
      }
    }

    setAutoFlippedAlign(chosenAlign !== desired ? chosenAlign : null);

    // 2. 计算基准边缘与微调平移 shiftX，确保面板严格锁在 [boundary.left, boundary.right] 容器可见范围内
    let basePanelLeft = 0;
    let basePanelRight = 0;

    if (chosenAlign === 'right') {
      basePanelRight = triggerRect.right;
      basePanelLeft = triggerRect.right - panelW;
    } else if (chosenAlign === 'center') {
      const triggerCenter = triggerRect.left + triggerRect.width / 2;
      basePanelLeft = triggerCenter - panelW / 2;
      basePanelRight = triggerCenter + panelW / 2;
    } else {
      basePanelLeft = triggerRect.left;
      basePanelRight = triggerRect.left + panelW;
    }

    let shift = 0;
    if (basePanelRight > boundary.right) {
      shift = -(basePanelRight - boundary.right);
    }
    if (basePanelLeft + shift < boundary.left) {
      shift = boundary.left - basePanelLeft;
    }

    setPanelShiftX(shift);

    // 3. 🎯 智能小三角箭头对齐与安全边距计算
    if (props.arrowOffset !== undefined) {
      setComputedArrowOffset(null);
    } else {
      const triggerMidX = triggerRect.width / 2;
      if (chosenAlign === 'right') {
        const targetArrowRight = triggerMidX + shift - 5;
        const clampedArrowRight = Math.max(14, Math.min(panelW - 14, targetArrowRight));
        setComputedArrowOffset(clampedArrowRight);
      } else if (chosenAlign === 'left') {
        const targetArrowLeft = triggerMidX - shift - 5;
        const clampedArrowLeft = Math.max(14, Math.min(panelW - 14, targetArrowLeft));
        setComputedArrowOffset(clampedArrowLeft);
      } else {
        setComputedArrowOffset(null);
      }
    }
  };

  createTrackedEffect(() => {
    if (isOpen()) {
      updateSmartPlacement();
      if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
        window.requestAnimationFrame(() => updateSmartPlacement());
      }
    } else {
      updateSmartPlacement();
    }
  });

  onSettled(() => {
    const handleRecompute = () => updateSmartPlacement();
    window.addEventListener('resize', handleRecompute);
    window.addEventListener('scroll', handleRecompute, true);
    // Solid 2：必须 return disposer，禁止 onSettled 内 onCleanup（Hub 下拉跨导航泄漏）
    return () => {
      window.removeEventListener('resize', handleRecompute);
      window.removeEventListener('scroll', handleRecompute, true);
    };
  });

  const effectiveAlign = () => autoFlippedAlign() || props.align || 'left';
  const alignClass = () => (effectiveAlign() === 'right' ? 'right-0' : effectiveAlign() === 'center' ? 'left-1/2 -translate-x-1/2' : 'left-0');

  const arrowBg = () => {
    if (props.arrowBg) return props.arrowBg.includes('var(--bg-card)') ? 'var(--bg-card, var(--bg-panel, #ffffff))' : props.arrowBg;
    const cls = props.panelClass || '';
    if (cls.includes('bg-[var(--bg-elevated)]')) return 'var(--bg-elevated, #ffffff)';
    if (cls.includes('bg-[var(--bg-panel)]') || cls.includes('bg-[var(--bg-card)]') || cls.includes('bg-white')) return 'var(--bg-card, var(--bg-panel, #ffffff))';
    return 'var(--bg-elevated, var(--bg-card, var(--bg-panel, #ffffff)))';
  };

  const arrowBorder = () => {
    if (props.arrowBorder) return props.arrowBorder.includes('var(--border-subtle)') ? 'var(--border-subtle, #e2e8f0)' : props.arrowBorder;
    const cls = props.panelClass || '';
    if (cls.includes('border-[var(--border-subtle)]')) return 'var(--border-subtle, #e2e8f0)';
    if (cls.includes('border-[var(--border)]')) return 'var(--border, #e2e8f0)';
    return 'var(--border-subtle, var(--border, #e2e8f0))';
  };

  const arrowOffsetVal = () => {
    if (props.arrowOffset !== undefined) {
      return typeof props.arrowOffset === 'number' ? `${props.arrowOffset}px` : props.arrowOffset;
    }
    const computed = computedArrowOffset();
    if (computed !== null && computed !== undefined) {
      return `${computed}px`;
    }
    return '32px';
  };

  const arrowStyle = createMemo<JSX.CSSProperties>(() => {
    const base: JSX.CSSProperties = {
      position: 'absolute', top: '-5px', width: '10px', height: '10px', transform: 'rotate(45deg)',
      'background-color': arrowBg(), 'border-top': `1px solid ${arrowBorder()}`, 'border-left': `1px solid ${arrowBorder()}`,
      'border-bottom': '0 none transparent', 'border-right': '0 none transparent', 'z-index': 25, 'pointer-events': 'none',
    };
    if (effectiveAlign() === 'right') {
      base.right = arrowOffsetVal();
    } else if (effectiveAlign() === 'center') {
      const shift = panelShiftX();
      base.left = '50%';
      base.transform = shift ? `translateX(calc(-50% - ${shift}px)) rotate(45deg)` : 'translateX(-50%) rotate(45deg)';
    } else {
      base.left = arrowOffsetVal();
    }
    return base;
  });

  return {
    effectiveAlign,
    alignClass,
    panelShiftX,
    arrowOffsetVal,
    arrowStyle,
    updateSmartPlacement,
  };
}
