import { createSignal, onCleanup } from 'solid-js';
import { clamp } from './helpers';

export interface RangeZoomState {
  zoom: () => number;
  setZoom: (val: number | ((prev: number) => number)) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetZoom: () => void;
  scrollContainerRef: (el: HTMLDivElement) => void;
  panBy: (deltaPx: number) => void;
  getScrollLeft: () => number;
  handleWheel: (e: WheelEvent) => void;
  handleTouchStart: (e: TouchEvent) => void;
  handleTouchMove: (e: TouchEvent) => void;
  handleTouchEnd: (e: TouchEvent) => void;
  scrollToSelection: (startSec: number, durationSec: number, totalDuration: number) => void;
}

export function useRangeZoom(minZoom = 1, maxZoom = 6): RangeZoomState {
  const [zoom, setZoomState] = createSignal(1);
  let containerEl: HTMLDivElement | undefined;

  let initialPinchDistance = 0;
  let initialPinchZoom = 1;

  const setZoom = (val: number | ((prev: number) => number)) => {
    setZoomState((prev) => {
      const next = typeof val === 'function' ? val(prev) : val;
      return clamp(Number(next.toFixed(2)), minZoom, maxZoom);
    });
  };

  const zoomIn = () => {
    const next = Math.min(maxZoom, Math.round((zoom() + 0.5) * 10) / 10);
    setZoom(next);
  };

  const zoomOut = () => {
    const next = Math.max(minZoom, Math.round((zoom() - 0.5) * 10) / 10);
    setZoom(next);
  };

  const resetZoom = () => {
    setZoom(1);
    if (containerEl) {
      containerEl.scrollLeft = 0;
    }
  };

  const scrollContainerRef = (el: HTMLDivElement) => {
    containerEl = el;
  };

  const getScrollContainer = () => containerEl;
  const getScrollLeft = () => containerEl?.scrollLeft ?? 0;

  const panBy = (deltaPx: number) => {
    if (containerEl) {
      containerEl.scrollLeft += deltaPx;
    }
  };

  // 鼠标滚轮：Shift+滚轮直接平移时间轴；纯滚轮则以指针为中心平滑缩放
  const handleWheel = (e: WheelEvent) => {
    if (!containerEl) return;
    e.preventDefault();

    // 1. Shift + 滚轮 或 鼠标水平滚轮：横向平移音轨画布
    if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      const delta = e.shiftKey ? e.deltaY : e.deltaX;
      containerEl.scrollLeft += delta;
      return;
    }

    const trackEl = containerEl.firstElementChild as HTMLElement | null;
    const trackRect = trackEl ? trackEl.getBoundingClientRect() : containerEl.getBoundingClientRect();
    const oldScrollLeft = containerEl.scrollLeft;

    // 鼠标在波形音轨内容内部的物理坐标
    const cursorInTrack = Math.max(0, e.clientX - trackRect.left);

    const zoomStep = Math.abs(e.deltaY) < 20 ? 0.1 : 0.25;
    const delta = e.deltaY < 0 ? zoomStep : -zoomStep;
    const current = zoom();
    const targetZoom = clamp(Number((current + delta).toFixed(2)), minZoom, maxZoom);

    if (targetZoom === current) return;

    // 相对缩放因子与位移量
    const scaleRatio = targetZoom / current;
    const newScrollLeft = Math.max(0, oldScrollLeft + cursorInTrack * (scaleRatio - 1));

    setZoomState(targetZoom);
    containerEl.scrollLeft = newScrollLeft;

    requestAnimationFrame(() => {
      if (containerEl) {
        containerEl.scrollLeft = newScrollLeft;
      }
    });
  };

  // 移动端双指捏合缩放 (Pinch-to-zoom)
  const handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length === 2 && containerEl) {
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      initialPinchDistance = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      initialPinchZoom = zoom();
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length === 2 && containerEl && initialPinchDistance > 0) {
      e.preventDefault();
      const t1 = e.touches[0];
      const t2 = e.touches[1];
      const currentDistance = Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
      const scale = currentDistance / initialPinchDistance;
      const targetZoom = clamp(Number((initialPinchZoom * scale).toFixed(2)), minZoom, maxZoom);

      const current = zoom();
      if (targetZoom === current) return;

      const trackEl = containerEl.firstElementChild as HTMLElement | null;
      const trackRect = trackEl ? trackEl.getBoundingClientRect() : containerEl.getBoundingClientRect();
      const centerClientX = (t1.clientX + t2.clientX) / 2;
      const cursorInTrack = Math.max(0, centerClientX - trackRect.left);

      const scaleRatio = targetZoom / current;
      const newScrollLeft = Math.max(0, containerEl.scrollLeft + cursorInTrack * (scaleRatio - 1));

      setZoomState(targetZoom);
      containerEl.scrollLeft = newScrollLeft;

      requestAnimationFrame(() => {
        if (containerEl) {
          containerEl.scrollLeft = newScrollLeft;
        }
      });
    }
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (e.touches.length < 2) {
      initialPinchDistance = 0;
    }
  };

  // 自动将选区居中滚入视口
  const scrollToSelection = (startSec: number, durationSec: number, totalDuration: number) => {
    if (!containerEl || zoom() <= 1 || totalDuration <= 0) return;
    const midSec = startSec + durationSec / 2;
    const ratio = midSec / totalDuration;
    const scrollWidth = containerEl.scrollWidth;
    const clientWidth = containerEl.clientWidth;
    const targetScroll = ratio * scrollWidth - clientWidth / 2;
    containerEl.scrollTo({ left: Math.max(0, targetScroll), behavior: 'smooth' });
  };

  onCleanup(() => {
    initialPinchDistance = 0;
  });

  return {
    zoom,
    setZoom,
    zoomIn,
    zoomOut,
    resetZoom,
    scrollContainerRef,
    getScrollContainer,
    panBy,
    getScrollLeft,
    handleWheel,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    scrollToSelection,
  };
}
