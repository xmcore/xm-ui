import { type Component, createMemo } from 'solid-js';
import { WaveTrack } from './WaveTrack';
import { TimeRuler } from './TimeRuler';
import { CutterHeader } from './CutterHeader';
import { CutterToolbar } from './CutterToolbar';
import { useRangeZoom } from './useRangeZoom';
import { useCutterDrag } from './useCutterDrag';
import { generateWaveBars } from './helpers';
import type { MediaRangeCutterProps } from './types';

export const MediaRangeCutter: Component<MediaRangeCutterProps> = (props) => {
  const total = () => Math.max(1, props.totalDuration ?? 60);
  const minDur = () => props.minDuration ?? 3;
  const maxDur = () => Math.min(total(), props.maxDuration ?? 60);

  let trackWrapperRef: HTMLDivElement | undefined;
  const rangeZoom = useRangeZoom(1, 6);

  // 随着音轨缩放动态提升声波晶柱采样率，使屏幕单位像素内的晶柱密度绝对恒定
  const waveBars = createMemo(() => {
    const z = Math.max(1, rangeZoom.zoom());
    const count = Math.min(600, Math.max(76, Math.round(76 * z)));
    return generateWaveBars(count);
  });

  // 拖拽、平移、微调与预设时长管理
  const cutterDrag = useCutterDrag({
    total,
    minDur,
    maxDur,
    start: () => props.start,
    duration: () => props.duration,
    getTrackWrapper: () => trackWrapperRef,
    onChange: props.onChange,
    onSeek: props.onSeek,
    panBy: rangeZoom.panBy,
  });

  return (
    <div
      class={['bg-white border border-gray-200 rounded-xl p-3.5 sm:p-4 flex flex-col gap-3 shadow-2xs w-full max-w-full overflow-hidden', props.class || ''].filter(Boolean).join(' ')}
    >
      <CutterHeader
        start={props.start}
        duration={props.duration}
        currentTime={props.currentTime}
        isPlaying={props.isPlaying}
        format={props.format}
        onFormatChange={props.onFormatChange}
        onTogglePlay={() => {
          props.onTogglePlay?.();
          rangeZoom.scrollToSelection(props.start, props.duration, total());
        }}
      />

      <div
        ref={rangeZoom.scrollContainerRef}
        onWheel={rangeZoom.handleWheel}
        onTouchStart={rangeZoom.handleTouchStart}
        onTouchMove={rangeZoom.handleTouchMove}
        onTouchEnd={rangeZoom.handleTouchEnd}
        class="relative w-full overflow-x-auto overflow-y-hidden rounded-xl border border-gray-100 bg-[rgba(249,250,251,0.5)] p-1 [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:bg-gray-300 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-400 [&::-webkit-scrollbar-track]:bg-transparent select-none touch-none"
      >
        <div
          ref={(el) => (trackWrapperRef = el)}
          class="relative min-w-full flex flex-col gap-1 transition-none"
          style={{ width: `${rangeZoom.zoom() * 100}%` }}
          onPointerDown={(e) => cutterDrag.handlePointerDown(e, 'pan')}
        >
          <WaveTrack
            totalDuration={total()}
            startSec={props.start}
            durationSec={props.duration}
            playheadSec={props.currentTime ?? props.start}
            isPlaying={props.isPlaying ?? false}
            waveBars={waveBars()}
            dragMode={cutterDrag.dragMode()}
            onTrackPointerDown={cutterDrag.handlePointerDown}
          />
          <TimeRuler totalDuration={total()} zoom={rangeZoom.zoom()} />
        </div>
      </div>

      <CutterToolbar
        duration={props.duration}
        totalDuration={total()}
        zoom={rangeZoom.zoom()}
        onAdjustStart={cutterDrag.adjustStart}
        onApplyPresetDuration={cutterDrag.applyPresetDuration}
        onSelectAll={() => {
          props.onChange({ start: 0, duration: total(), end: total() });
          rangeZoom.resetZoom();
        }}
        onZoomIn={rangeZoom.zoomIn} onZoomOut={rangeZoom.zoomOut} onResetZoom={rangeZoom.resetZoom}
        onFocusSelection={() => rangeZoom.scrollToSelection(props.start, props.duration, total())}
      />
    </div>
  );
};
