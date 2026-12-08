import { type Component, For, Show } from 'solid-js';
import { formatTimestamp } from './helpers';
import type { DragMode } from './types';

interface WaveTrackProps {
  totalDuration: number;
  startSec: number;
  durationSec: number;
  playheadSec: number;
  isPlaying: boolean;
  waveBars: number[];
  dragMode: DragMode;
  onTrackPointerDown: (e: PointerEvent, mode: DragMode) => void;
}

export const WaveTrack: Component<WaveTrackProps> = (props) => {
  const total = () => Math.max(1, props.totalDuration);
  const startPct = () => Math.min(100, Math.max(0, (props.startSec / total()) * 100));
  const endSec = () => Math.min(total(), props.startSec + props.durationSec);
  const endPct = () => Math.min(100, Math.max(0, (endSec() / total()) * 100));
  const widthPct = () => Math.max(0, endPct() - startPct());
  const playheadPct = () => Math.min(100, Math.max(0, (props.playheadSec / total()) * 100));

  return (
    <div
      class={[
        'relative h-24 bg-white rounded-xl border border-gray-200 shadow-inner overflow-hidden select-none touch-none',
        props.dragMode === 'pan' ? 'cursor-grabbing' : 'cursor-grab'
      ].join(' ')}
      onPointerDown={(e) => {
        // 点击或拖动画布空白区域：触发抓手平移模式（拖动平移视口，单击跳转播放头）
        props.onTrackPointerDown(e, 'pan');
      }}
      title="按住空白区域左右拖动可查看音轨，单击可跳转播放进度"
    >
      {/* 声波晶柱阵列 (置于底层，通过响应式 isInSelection() 实时精准高亮选区) */}
      <div class="absolute inset-0 flex items-center justify-between px-2.5 gap-[1px] pointer-events-none z-0">
        <For keyed={false} each={props.waveBars}>
          {(barHeight, idx) => {
            // Solid 2.0 keyed={false} 模式下：barHeight 是 Accessor (() => number)，idx 是稳定数值索引 (number)
            const barSec = () => (idx / (props.waveBars.length || 1)) * total();
            const isInSelection = () => barSec() >= props.startSec && barSec() <= endSec();
            const isNearPlayhead = () =>
              props.isPlaying && Math.abs(barSec() - props.playheadSec) <= total() * 0.02;

            const heightVal = () => (typeof barHeight === 'function' ? barHeight() : barHeight);

            return (
              <div class="flex-1 flex items-center justify-center h-full">
                <div
                  class={[
                    'w-full max-w-[3.5px] rounded-full transition-[background-color,transform,opacity] duration-150',
                    {
                      'bg-gradient-to-t from-[var(--brand,#e11d48)] to-rose-400 scale-y-110 shadow-2xs': isInSelection(),
                      'bg-gray-200 opacity-60': !isInSelection(),
                      '!scale-y-130 !bg-rose-500 !brightness-125 shadow-xs': isNearPlayhead(),
                    }
                  ]}
                  style={{
                    height: `${isInSelection() ? Math.min(100, Math.floor(heightVal() * 1.15)) : Math.floor(heightVal() * 0.65)}%`,
                  }}
                />
              </div>
            );
          }}
        </For>
      </div>

      {/* 选区高光覆层 (支持整体按住平移，挂载 touch-none 防止与外层滚动冲突) */}
      <div
        class={[
          'absolute top-0 bottom-0 z-10 border-y border-[rgba(var(--brand-rgb,225,29,72),0.35)]',
          'bg-[rgba(var(--brand-rgb,225,29,72),0.05)] cursor-grab active:cursor-grabbing transition-colors touch-none',
          props.dragMode === 'middle' ? 'bg-[rgba(var(--brand-rgb,225,29,72),0.12)]' : ''
        ].filter(Boolean).join(' ')}
        style={{
          left: `${startPct()}%`,
          width: `${widthPct()}%`,
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          props.onTrackPointerDown(e, 'middle');
        }}
        title="按住选区可整体左右平移"
      >
        {/* 选区中央微型胶囊徽章 */}
        <div class="absolute top-1 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-[rgba(255,255,255,0.95)] border border-rose-200 shadow-2xs pointer-events-none flex items-center gap-1">
          <span class="w-1.5 h-1.5 rounded-full bg-[var(--brand,#e11d48)]" />
          <span class="text-[10px] font-mono font-bold text-gray-700">
            {props.durationSec.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* 实时播放头扫描指示线 */}
      <Show when={props.isPlaying || props.playheadSec > 0}>
        <div
          class="absolute top-0 bottom-0 w-[2px] bg-rose-600 z-20 pointer-events-none transition-transform duration-75 shadow-[0_0_8px_rgba(225,29,72,0.8)]"
          style={{ left: `${playheadPct()}%` }}
        >
          <div class="w-2.5 h-2.5 -ml-[4px] -mt-0.5 rounded-full bg-rose-600 border border-white shadow-sm" />
        </div>
      </Show>

      {/* 左侧起点调节手柄 (touch-none) */}
      <div
        class="absolute top-0 bottom-0 w-5 -ml-2.5 z-30 cursor-ew-resize flex items-center justify-center group touch-none"
        style={{ left: `${startPct()}%` }}
        onPointerDown={(e) => {
          e.stopPropagation();
          props.onTrackPointerDown(e, 'start');
        }}
        title="拖动调整切片起点"
      >
        <div class="w-3.5 h-16 bg-white border-2 border-[var(--brand,#e11d48)] rounded-md shadow-md flex items-center justify-center group-hover:scale-105 group-hover:shadow-lg transition-transform">
          <div class="w-0.5 h-6 bg-rose-300 rounded-full" />
        </div>
        {/* 起点悬浮时间气泡 */}
        <div class="absolute -top-6 px-1.5 py-0.5 rounded bg-gray-900 text-white text-[9px] font-mono font-medium shadow whitespace-nowrap pointer-events-none opacity-90">
          {formatTimestamp(props.startSec)}
        </div>
      </div>

      {/* 右侧终点调节手柄 (touch-none) */}
      <div
        class="absolute top-0 bottom-0 w-5 -ml-2.5 z-30 cursor-ew-resize flex items-center justify-center group touch-none"
        style={{ left: `${endPct()}%` }}
        onPointerDown={(e) => {
          e.stopPropagation();
          props.onTrackPointerDown(e, 'end');
        }}
        title="拖动调整切片终点"
      >
        <div class="w-3.5 h-16 bg-white border-2 border-[var(--brand,#e11d48)] rounded-md shadow-md flex items-center justify-center group-hover:scale-105 group-hover:shadow-lg transition-transform">
          <div class="w-0.5 h-6 bg-rose-300 rounded-full" />
        </div>
        {/* 终点悬浮时间气泡 */}
        <div class="absolute -top-6 px-1.5 py-0.5 rounded bg-gray-900 text-white text-[9px] font-mono font-medium shadow whitespace-nowrap pointer-events-none opacity-90">
          {formatTimestamp(endSec())}
        </div>
      </div>
    </div>
  );
};
