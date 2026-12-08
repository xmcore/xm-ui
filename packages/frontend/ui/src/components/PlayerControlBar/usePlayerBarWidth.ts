import { createMemo, createSignal, onSettled } from '../../utils/solidCompat';
import { buildBackdropClipPath } from './progressBarArcMath';

/** 播放条宽度。窗口拖拽和布局变化都重新量，拱起进度才能跟着唱片。 */
export function usePlayerBarWidth(getBar: () => HTMLDivElement | undefined) {
  const [barWidth, setBarWidth] = createSignal(1200);
  onSettled(() => {
    const updateWidth = () => {
      const bar = getBar();
      if (bar && bar.clientWidth > 0) setBarWidth(bar.clientWidth);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    const bar = getBar();
    const ro = typeof ResizeObserver !== 'undefined' && bar ? new ResizeObserver(updateWidth) : null;
    if (ro && bar) ro.observe(bar);
    return () => {
      window.removeEventListener('resize', updateWidth);
      ro?.disconnect();
    };
  });
  return barWidth;
}

export interface PlayerBarCenterInput {
  barWidth: () => number;
  bare?: () => boolean | undefined;
  isStandalone?: () => boolean | undefined;
  targetCenterX?: () => number | undefined;
  barLeft?: () => number | undefined;
  hasUserWidget: () => boolean;
  collapsed?: () => boolean | undefined;
}

export function usePlayerBarCenter(input: PlayerBarCenterInput) {
  const [measuredHostDiscX, setMeasuredHostDiscX] = createSignal(0);
  const [measuredAtCx, setMeasuredAtCx] = createSignal(0);

  const effectiveLocalCx = createMemo(() => {
    if (input.bare?.() || input.isStandalone?.()) return (input.barWidth() || 800) / 2;
    const targetCx = input.targetCenterX?.();
    const left = input.barLeft?.();
    if (targetCx !== undefined && left !== undefined && targetCx > 0) {
      return targetCx - left;
    }
    const w = input.barWidth();
    if (w <= 0) return 0;
    const isMob = w < 768;
    const sideW = isMob || !input.hasUserWidget() ? 0 : input.collapsed?.() ? 52 : 200;
    return (w + sideW) / 2;
  });

  const backdropClipPath = createMemo(() => {
    const w = input.barWidth();
    if (w <= 0) return '';
    const baseCx = effectiveLocalCx();
    const discX = measuredHostDiscX();
    const atCx = measuredAtCx();
    const syncedCx =
      discX > 0
        ? baseCx > 0 && atCx > 0
          ? discX + (baseCx - atCx)
          : discX
        : baseCx;
    return buildBackdropClipPath(w, syncedCx);
  });

  const handleHostDiscCenterChange = (hostX: number, atCx: number) => {
    setMeasuredHostDiscX(hostX);
    setMeasuredAtCx(atCx);
  };

  return {
    effectiveLocalCx,
    backdropClipPath,
    handleHostDiscCenterChange,
  };
}
