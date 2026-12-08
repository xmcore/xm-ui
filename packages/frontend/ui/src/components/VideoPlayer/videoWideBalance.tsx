import { createMemo } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { PlaybackSpeedPicker } from '../PlayerControlBar/PlaybackSpeedPicker';
import { VolumeWidget } from '../VolumeWidget';

/** 左右个数最多差 1。奇数时左侧多一个。 */
export function splitEven<T>(items: T[]): [T[], T[]] {
  const mid = Math.ceil(items.length / 2);
  return [items.slice(0, mid), items.slice(mid)];
}

/**
 * 右侧已经固定了 fixedRight 个图标时，把其余按钮摊开，使左右总数最多差 1。
 */
export function splitWithFixedRight<T>(items: T[], fixedRight: number): [T[], T[]] {
  let bestL = 0;
  let best = Number.POSITIVE_INFINITY;
  for (let left = 0; left <= items.length; left++) {
    const right = items.length - left + fixedRight;
    const diff = Math.abs(left - right);
    if (diff < best || (diff === best && left > bestL)) {
      best = diff;
      bestL = left;
    }
  }
  return [items.slice(0, bestL), items.slice(bestL)];
}

export function useBalancedWideSides(input: {
  tools: () => JSX.Element[] | undefined;
  iconBtn: string;
  onSeekRelative: (seconds: number) => void;
  speed: () => number;
  onSpeedChange: (speed: number) => void;
  volume: () => number;
  muted: () => boolean;
  onVolumeChange: (volume: number) => void;
  onToggleMute: () => void;
  fullscreen: () => boolean;
  isFullscreen: () => boolean;
  onToggleFullscreen: () => void;
}) {
  const rewind = (
    <button type="button" class={input.iconBtn} onClick={() => input.onSeekRelative(-10)} title="快退 10 秒">
      <span class="i-carbon-rewind-10 text-base" />
    </button>
  );
  const forward = (
    <button type="button" class={input.iconBtn} onClick={() => input.onSeekRelative(10)} title="快进 10 秒">
      <span class="i-carbon-forward-10 text-base" />
    </button>
  );
  const speedEl = <PlaybackSpeedPicker speed={input.speed()} onSpeedChange={input.onSpeedChange} class="text-white" />;
  const volumeEl = (
    <VolumeWidget
      volume={input.volume()}
      isMuted={input.muted()}
      onVolumeChange={input.onVolumeChange}
      onToggleMute={input.onToggleMute}
      orientation="vertical"
      brandColor="var(--brand, #e11d48)"
      class="w-8 h-8 rounded-full hover:bg-[rgba(255,255,255,0.18)] text-white shrink-0"
    />
  );
  const fsEl = (
    <button type="button" class={input.iconBtn} onClick={() => input.onToggleFullscreen()} title="全屏">
      <span class={input.isFullscreen() ? 'i-carbon-minimize text-base' : 'i-carbon-maximize text-base'} />
    </button>
  );
  return createMemo(() => {
    const tools = input.tools() || [];
    if (!tools.length) return null;
    const items: JSX.Element[] = [rewind, forward, ...tools, speedEl, volumeEl];
    if (input.fullscreen()) items.push(fsEl);
    const [left, right] = splitEven(items);
    return { left, right };
  });
}
