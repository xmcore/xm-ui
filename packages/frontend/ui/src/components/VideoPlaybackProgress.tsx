import type { JSX } from '@solidjs/web';

import { Show } from '../utils/solidCompat';

export interface VideoPlaybackProgressProps {
  /** 0–100 */
  percent: number;
  currentTime?: number;
  duration?: number;
  positionLabel?: string;
  durationLabel?: string;
  onSeek?: (progress: number) => void;
  trailing?: JSX.Element;
  class?: string;
}

function formatClock(seconds?: number): string {
  if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) return `${h}:${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

/** 列表/卡片底部紧凑播放进度条：全端等宽自适应，窄屏零文字重叠 */
export function VideoPlaybackProgress(props: VideoPlaybackProgressProps) {
  const pct = () => Math.max(0, Math.min(100, props.percent || 0));
  const posText = () => props.positionLabel ?? formatClock(props.currentTime);
  const durText = () => props.durationLabel ?? formatClock(props.duration);

  const handleTrackClick = (e: MouseEvent) => {
    if (!props.onSeek) return;
    e.stopPropagation();
    const el = e.currentTarget as HTMLDivElement;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    props.onSeek(ratio);
  };

  return (
    <div
      class={`w-full min-w-0 flex flex-col gap-1 select-none ${props.class || ''}`}
      onClick={(e) => {
        if (props.onSeek) e.stopPropagation();
      }}
    >
      <div
        class={[
          'relative w-full h-1.5 rounded-full bg-gray-100 overflow-hidden',
          { 'cursor-pointer': Boolean(props.onSeek) },
        ]}
        onClick={handleTrackClick}
      >
        <div
          class="h-full rounded-full bg-[var(--brand,#07c160)] transition-[width] duration-150"
          style={{ width: `${pct().toFixed(1)}%` }}
        />
      </div>

      <div class="flex items-center justify-between gap-2 text-[10px] font-mono leading-none text-gray-500">
        <span class="truncate">{posText()}</span>
        <div class="flex items-center gap-1.5 shrink-0">
          <span>{durText()}</span>
          <Show when={props.trailing}>
            <span class="text-[var(--text-muted)] opacity-75">{props.trailing}</span>
          </Show>
        </div>
      </div>
    </div>
  );
}

export default VideoPlaybackProgress;
