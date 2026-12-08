import { createSignal, createEffect, onSettled, onCleanup, type Accessor, createTrackedEffect } from '../../utils/solidCompat';

export interface UseImagePanZoomOptions {
  zoom: Accessor<number>;
  rotation: Accessor<number>;
  url: Accessor<string | undefined>;
  ocrActive: Accessor<boolean>;
  viewportRef: () => HTMLDivElement | undefined;
  imgRef: () => HTMLImageElement | undefined;
  naturalDim: Accessor<{ width: number; height: number }>;
  onZoomChange?: (updater: number | ((prev: number) => number)) => void;
  /** 放大后长按已锁定切图时，平移必须让位 */
  suppressPan?: Accessor<boolean>;
}

/**
 * useImagePanZoom — 高性能 GPU 加速图片缩放平移交互引擎 (≤ 150 行)
 * 放大后短按拖动可向任意方向平移看全图。
 * 长按锁定切图时由 suppressPan 让出这次手势。
 */
export function useImagePanZoom(options: UseImagePanZoomOptions) {
  const [panOffset, setPanOffset] = createSignal<{ x: number; y: number }>({ x: 0, y: 0 }, { ownedWrite: true });
  const [isPanning, setIsPanning] = createSignal(false, { ownedWrite: true });

  const resetPan = () => setPanOffset({ x: 0, y: 0 });

  createTrackedEffect(() => {
    options.url();
    resetPan();
  });

  createTrackedEffect(() => {
    if (options.zoom() <= 100) {
      resetPan();
    }
  });

  const getPanBounds = () => {
    const el = options.viewportRef();
    const vw = el?.clientWidth || (typeof window !== 'undefined' ? window.innerWidth : 800);
    const vh = el?.clientHeight || (typeof window !== 'undefined' ? window.innerHeight : 600);
    const scale = options.zoom() / 100;
    const img = options.imgRef();
    const dim = options.naturalDim();
    const iw = (img?.clientWidth || dim.width || vw) * scale;
    const ih = (img?.clientHeight || dim.height || vh) * scale;
    const maxX = Math.max(0, (iw - vw * 0.4) / 2 + 100);
    const maxY = Math.max(0, (ih - vh * 0.4) / 2 + 100);
    return { maxX, maxY };
  };

  const handleDoubleClick = (e: MouseEvent) => {
    if (options.ocrActive() || (e.target as HTMLElement)?.closest('button') || !options.onZoomChange) return;
    const nextZoom = options.zoom() === 100 ? 200 : 100;
    if (nextZoom === 100) resetPan();
    options.onZoomChange(nextZoom);
  };

  let isMouseDragging = false;
  let panPending = false;
  let isTouchPanning = false;
  let touchAxisLocked = false;
  let mouseStartX = 0;
  let mouseStartY = 0;
  let panStartX = 0;
  let panStartY = 0;

  const abortPan = () => {
    panPending = false;
    isMouseDragging = false;
    isTouchPanning = false;
    touchAxisLocked = false;
    setIsPanning(false);
  };

  const beginPan = (x: number, y: number) => {
    if (options.zoom() <= 100 || isMouseDragging) return;
    panPending = false;
    isMouseDragging = true;
    mouseStartX = x;
    mouseStartY = y;
    panStartX = panOffset().x;
    panStartY = panOffset().y;
    setIsPanning(true);
  };

  const movePan = (x: number, y: number) => {
    if (options.suppressPan?.() || !isMouseDragging) return;
    const dx = x - mouseStartX;
    const dy = y - mouseStartY;
    const { maxX, maxY } = getPanBounds();
    setPanOffset({
      x: Math.max(-maxX, Math.min(maxX, panStartX + dx)),
      y: Math.max(-maxY, Math.min(maxY, panStartY + dy)),
    });
  };

  const endPan = () => {
    isMouseDragging = false;
    panPending = false;
    setIsPanning(false);
  };

  const handleMouseDown = (e: MouseEvent) => {
    if (e.button !== 0 || options.zoom() <= 100) return;
    if ((e.target as HTMLElement)?.closest('button')) return;

    panPending = true;
    isMouseDragging = false;
    mouseStartX = e.clientX;
    mouseStartY = e.clientY;
    panStartX = panOffset().x;
    panStartY = panOffset().y;
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (options.suppressPan?.()) {
      abortPan();
      return;
    }
    if (panPending && !isMouseDragging) {
      const dx = e.clientX - mouseStartX;
      const dy = e.clientY - mouseStartY;
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      beginPan(mouseStartX, mouseStartY);
    }
    movePan(e.clientX, e.clientY);
  };

  const handleMouseUp = () => {
    if (isMouseDragging || panPending) endPan();
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    onCleanup(() => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    });
  }

  const attachViewport = () => {
    const el = options.viewportRef();
    if (!el || typeof el.addEventListener !== 'function') return () => {};

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!options.onZoomChange) return;
      const delta = e.deltaY < 0 ? 15 : -15;
      options.onZoomChange((prev) => {
        const next = Math.max(25, Math.min(500, Math.round((prev + delta) / 5) * 5));
        if (next <= 100) resetPan();
        return next;
      });
    };

    let touchStartDist = 0;
    let touchStartZoom = 100;
    let touchStartMidX = 0;
    let touchStartMidY = 0;
    let touchPanStartX = 0;
    let touchPanStartY = 0;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        touchStartDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        touchStartZoom = options.zoom();
        touchStartMidX = (t0.clientX + t1.clientX) / 2;
        touchStartMidY = (t0.clientY + t1.clientY) / 2;
        touchPanStartX = panOffset().x;
        touchPanStartY = panOffset().y;
        setIsPanning(true);
      } else if (e.touches.length === 1 && options.zoom() > 100) {
        const t0 = e.touches[0];
        isTouchPanning = true;
        touchAxisLocked = false;
        touchStartMidX = t0.clientX;
        touchStartMidY = t0.clientY;
        touchPanStartX = panOffset().x;
        touchPanStartY = panOffset().y;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && touchStartDist > 0 && options.onZoomChange) {
        e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const currentDist = Math.hypot(t0.clientX - t1.clientX, t0.clientY - t1.clientY);
        if (currentDist > 0) {
          const scaleRatio = currentDist / touchStartDist;
          const nextZoom = Math.max(25, Math.min(500, Math.round((touchStartZoom * scaleRatio) / 5) * 5));
          options.onZoomChange(nextZoom);

          const curMidX = (t0.clientX + t1.clientX) / 2;
          const curMidY = (t0.clientY + t1.clientY) / 2;
          const dx = curMidX - touchStartMidX;
          const dy = curMidY - touchStartMidY;
          const { maxX, maxY } = getPanBounds();
          setPanOffset({
            x: Math.max(-maxX, Math.min(maxX, touchPanStartX + dx)),
            y: Math.max(-maxY, Math.min(maxY, touchPanStartY + dy)),
          });
        }
      } else if (e.touches.length === 1 && isTouchPanning && options.zoom() > 100) {
        if (options.suppressPan?.()) {
          isTouchPanning = false;
          setIsPanning(false);
          return;
        }
        const t0 = e.touches[0];
        const dx = t0.clientX - touchStartMidX;
        const dy = t0.clientY - touchStartMidY;
        if (!touchAxisLocked) {
          if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
          touchAxisLocked = true;
          setIsPanning(true);
        }
        e.preventDefault();
        const { maxX, maxY } = getPanBounds();
        setPanOffset({
          x: Math.max(-maxX, Math.min(maxX, touchPanStartX + dx)),
          y: Math.max(-maxY, Math.min(maxY, touchPanStartY + dy)),
        });
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        isTouchPanning = false;
        touchAxisLocked = false;
        touchStartDist = 0;
        setIsPanning(false);
        if (options.zoom() <= 100) resetPan();
      } else if (e.touches.length === 1 && options.zoom() > 100) {
        const t0 = e.touches[0];
        touchStartMidX = t0.clientX;
        touchStartMidY = t0.clientY;
        touchPanStartX = panOffset().x;
        touchPanStartY = panOffset().y;
        isTouchPanning = true;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    el.addEventListener('touchstart', handleTouchStart, { passive: false });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('wheel', handleWheel);
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  };

  let detachViewport = attachViewport();
  onCleanup(() => detachViewport());
  onSettled(() => {
    detachViewport();
    detachViewport = attachViewport();
    return () => detachViewport();
  });

  return {
    panOffset,
    isPanning,
    resetPan,
    handleMouseDown,
    handleDoubleClick,
    abortPan,
    beginPan,
    movePan,
    endPan,
  };
}
