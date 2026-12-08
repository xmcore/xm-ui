import { createSignal, onCleanup } from '../../utils/solidCompat';
import { useGallery3dTransforms } from './gallery3dTransforms';

export interface UseGallery3dGestureOptions {
  zoom: () => number;
  rotation: () => number;
  hasMultiple: () => boolean;
  canPrev: () => boolean;
  canNext: () => boolean;
  onPrev: () => void;
  onNext: () => void;
  panOffset?: () => { x: number; y: number };
  isPanning?: () => boolean;
  /** 切图手势锁定后通知平移引擎让位 */
  onHorizontalLock?: () => void;
  /** 放大后短按拖动：直接平移图片 */
  onBeginPan?: (x: number, y: number) => void;
  onPanMove?: (x: number, y: number) => void;
  onEndPan?: () => void;
  /** 放大后长按进入切图时为 true，短按移动时为 false */
  onSwitchArmed?: (armed: boolean) => void;
  ocrActive?: () => boolean;
}

/** 按住拖动每跨过该像素就切一张，松手轻扫仍用更短阈值 */
const STEP_PX = 120;
const FLICK_PX = 55;
const MOVE_SLOP = 8;
/** 放大后按住超过此时长再拖，才进入左右切图 */
export const GALLERY_HOLD_MS = 350;

/**
 * 三联屏画廊手势：未放大时按住拖动可连续切图。
 * 放大后短按移动交给平移看全图；长按后再左右拖动才切图。
 */
export function useGallery3dGesture(options: UseGallery3dGestureOptions) {
  const [dragOffset, setDragOffset] = createSignal(0, { ownedWrite: true });
  const [isSwiping, setIsSwiping] = createSignal(false, { ownedWrite: true });
  const [animDirection, setAnimDirection] = createSignal<'next' | 'prev' | null>(null, { ownedWrite: true });

  let anchorX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let isPointerDown = false;
  let stepsCommitted = 0;
  let animUntil = 0;
  let switchArmed = false;
  let passedToPan = false;
  let animTimer: ReturnType<typeof setTimeout> | null = null;
  let holdTimer: ReturnType<typeof setTimeout> | null = null;
  let yielded = false;

  const zoomed = () => options.zoom() > 100;

  const clearHold = () => {
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = null;
  };

  const setArmed = (armed: boolean) => {
    switchArmed = armed;
    options.onSwitchArmed?.(armed);
  };

  const playStep = (dir: 'next' | 'prev') => {
    if (animTimer) clearTimeout(animTimer);
    setAnimDirection(dir);
    setDragOffset(0);
    if (dir === 'next') options.onNext();
    else options.onPrev();
    animUntil = Date.now() + 280;
    animTimer = setTimeout(() => setAnimDirection(null), 280);
  };

  const trigger3dSwitch = (dir: 'next' | 'prev') => {
    if (dir === 'next' && !options.canNext()) return;
    if (dir === 'prev' && !options.canPrev()) return;
    setIsSwiping(false);
    playStep(dir);
  };

  const releasePointer = (e?: PointerEvent) => {
    if (e?.pointerId != null) {
      try {
        (e.currentTarget as HTMLElement)?.releasePointerCapture?.(e.pointerId);
      } catch { /* 捕获可能已释放 */ }
    }
  };

  const consumeSteps = () => {
    let guard = 0;
    while (guard++ < 48) {
      const delta = lastX - anchorX;
      if (delta <= -STEP_PX && options.canNext()) {
        anchorX -= STEP_PX;
        playStep('next');
        stepsCommitted += 1;
        continue;
      }
      if (delta >= STEP_PX && options.canPrev()) {
        anchorX += STEP_PX;
        playStep('prev');
        stepsCommitted += 1;
        continue;
      }
      break;
    }
  };

  const applyDragOffset = () => {
    const delta = lastX - anchorX;
    const blocked = (delta > 0 && !options.canPrev()) || (delta < 0 && !options.canNext());
    setDragOffset(blocked ? delta * 0.28 : delta * 0.85);
  };

  const yieldToDetach = () => {
    clearHold();
    setArmed(false);
    yielded = true;
    setIsSwiping(false);
    setDragOffset(0);
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement)?.closest?.('button')) return;
    try {
      (e.currentTarget as HTMLElement)?.setPointerCapture?.(e.pointerId);
    } catch { /* 非元素目标忽略 */ }
    isPointerDown = true;
    yielded = false;
    stepsCommitted = 0;
    passedToPan = false;
    setArmed(false);
    anchorX = e.clientX;
    lastX = e.clientX;
    lastY = e.clientY;
    startY = e.clientY;
    setDragOffset(0);
    clearHold();
    if (zoomed()) {
      holdTimer = setTimeout(() => {
        holdTimer = null;
        if (!isPointerDown || passedToPan || yielded) return;
        anchorX = lastX;
        startY = lastY;
        setArmed(true);
        options.onHorizontalLock?.();
      }, GALLERY_HOLD_MS);
    }
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!isPointerDown || yielded) return;
    lastX = e.clientX;
    lastY = e.clientY;
    const dx = e.clientX - anchorX;
    const dy = e.clientY - startY;

    if (zoomed() && !switchArmed) {
      if (!passedToPan) {
        if (Math.hypot(dx, dy) < MOVE_SLOP) return;
        passedToPan = true;
        clearHold();
        options.onBeginPan?.(anchorX, startY);
      }
      options.onPanMove?.(e.clientX, e.clientY);
      return;
    }

    if (!isSwiping()) {
      if (Math.abs(dx) < MOVE_SLOP && Math.abs(dy) < MOVE_SLOP) return;
      const horizontal = Math.abs(dx) > Math.abs(dy) * 1.2;
      if (!horizontal) return;
      setIsSwiping(true);
      options.onHorizontalLock?.();
    }

    consumeSteps();
    if (stepsCommitted > 0 && Date.now() < animUntil && Math.abs(lastX - anchorX) < STEP_PX) {
      setDragOffset(0);
      return;
    }
    applyDragOffset();
  };

  const handlePointerUp = (e?: PointerEvent) => {
    clearHold();
    if (passedToPan) {
      options.onEndPan?.();
      releasePointer(e);
      isPointerDown = false;
      passedToPan = false;
      setArmed(false);
      setDragOffset(0);
      setIsSwiping(false);
      return;
    }
    if (!isPointerDown && !isSwiping()) {
      setArmed(false);
      return;
    }
    releasePointer(e);
    isPointerDown = false;
    setArmed(false);
    if (stepsCommitted === 0 && isSwiping()) {
      const delta = lastX - anchorX;
      if (delta > FLICK_PX && options.canPrev()) playStep('prev');
      else if (delta < -FLICK_PX && options.canNext()) playStep('next');
      else setDragOffset(0);
    } else if (Math.abs(lastX - anchorX) >= STEP_PX) {
      consumeSteps();
    } else {
      setDragOffset(0);
    }
    setIsSwiping(false);
  };

  onCleanup(() => {
    if (animTimer) clearTimeout(animTimer);
    clearHold();
  });

  const transforms = useGallery3dTransforms({
    zoom: options.zoom,
    rotation: options.rotation,
    dragOffset,
    isSwiping,
    animDirection,
    panOffset: options.panOffset,
    isPanning: options.isPanning,
  });

  return {
    isSwiping,
    dragOffset,
    animDirection,
    centerTransformStyle: transforms.centerTransformStyle,
    prevTransformStyle: transforms.prevTransformStyle,
    nextTransformStyle: transforms.nextTransformStyle,
    transformStyle: transforms.centerTransformStyle,
    trigger3dSwitch,
    yieldToDetach,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
  };
}
