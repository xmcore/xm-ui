import { createSignal, onCleanup, type Accessor } from 'solid-js';
import { clamp, calculateDraggedRange } from './helpers';
import type { DragMode } from './types';

export interface UseCutterDragOptions {
  total: Accessor<number>;
  minDur: Accessor<number>;
  maxDur: Accessor<number>;
  start: Accessor<number>;
  duration: Accessor<number>;
  getTrackWrapper: () => HTMLDivElement | undefined;
  onChange: (range: { start: number; duration: number; end: number }) => void;
  onSeek?: (time: number) => void;
  panBy: (deltaPx: number) => void;
}

export interface CutterDragState {
  dragMode: Accessor<DragMode>;
  handlePointerDown: (e: PointerEvent, mode: DragMode) => void;
  adjustStart: (delta: number) => void;
  applyPresetDuration: (targetDuration: number) => void;
}

export function useCutterDrag(options: UseCutterDragOptions): CutterDragState {
  const [dragMode, setDragMode] = createSignal<DragMode>('none');
  const [dragStartX, setDragStartX] = createSignal(0);
  const [initialStart, setInitialStart] = createSignal(options.start());
  const [initialDuration, setInitialDuration] = createSignal(options.duration());
  const [baseTrackWidth, setBaseTrackWidth] = createSignal(1);

  const handlePointerDown = (e: PointerEvent, mode: DragMode) => {
    e.preventDefault();
    const trackRect = options.getTrackWrapper()?.getBoundingClientRect();
    const curWidth = trackRect?.width || baseTrackWidth();
    setBaseTrackWidth(curWidth);
    setDragMode(mode);
    setDragStartX(e.clientX);
    setInitialStart(options.start());
    setInitialDuration(options.duration());

    let movedDistance = 0;
    let lastClientX = e.clientX;

    try {
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      // 容错兼容
    }

    const onPointerMove = (moveEv: PointerEvent) => {
      const stepX = moveEv.clientX - lastClientX;
      lastClientX = moveEv.clientX;
      movedDistance += Math.abs(stepX);

      // 1. 若为画布抓手平移模式：直接平移音轨视口，绝对不移动选区
      if (mode === 'pan') {
        options.panBy?.(-stepX);
        return;
      }

      // 2. 若为手柄/选区拖动：根据真实像素宽度比例计算时间位移
      const deltaX = moveEv.clientX - dragStartX();
      const deltaSec = (deltaX / curWidth) * options.total();

      const nextRange = calculateDraggedRange({
        mode,
        deltaSec,
        initialStart: initialStart(),
        initialDuration: initialDuration(),
        total: options.total(),
        minDur: options.minDur(),
        maxDur: options.maxDur(),
      });
      options.onChange(nextRange);
    };

    const onPointerUp = (upEv: PointerEvent) => {
      try {
        if ((e.target as HTMLElement)?.hasPointerCapture?.(e.pointerId)) {
          (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        }
      } catch {
        // 容错兼容
      }
      setDragMode('none');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);

      // 若在空白声波背景上点击且未拖动画布（移动距离 ≤ 3px），视为按位置跳转播放头
      if (mode === 'pan' && movedDistance <= 3 && trackRect && curWidth > 0) {
        const clickPct = (upEv.clientX - trackRect.left) / curWidth;
        const clickSec = clamp(clickPct * options.total(), 0, options.total());
        options.onSeek?.(Number(clickSec.toFixed(1)));
      }
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
  };

  const adjustStart = (delta: number) => {
    const curEnd = options.start() + options.duration();
    const newStart = clamp(options.start() + delta, 0, curEnd - options.minDur());
    const newDur = curEnd - newStart;
    options.onChange({
      start: Number(newStart.toFixed(1)),
      duration: Number(newDur.toFixed(1)),
      end: Number(curEnd.toFixed(1)),
    });
  };

  const applyPresetDuration = (targetDuration: number) => {
    const dur = clamp(targetDuration, options.minDur(), options.maxDur());
    let st = options.start();
    if (st + dur > options.total()) {
      st = Math.max(0, options.total() - dur);
    }
    options.onChange({
      start: Number(st.toFixed(1)),
      duration: Number(dur.toFixed(1)),
      end: Number((st + dur).toFixed(1)),
    });
  };

  onCleanup(() => {
    setDragMode('none');
  });

  return {
    dragMode,
    handlePointerDown,
    adjustStart,
    applyPresetDuration,
  };
}
