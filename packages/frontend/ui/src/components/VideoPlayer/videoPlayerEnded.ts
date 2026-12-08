/** 播放结束：单曲循环 / 列表续播 */
import type { VideoPlayerProps } from './types';

export interface VideoEndedCtx {
  playMode: VideoPlayerProps['playMode'] | 'single' | 'loop' | 'random' | 'sequence'
  hasNext?: boolean
  onNextEpisode?: () => void
  onEnded?: () => void
  onPlayStateChange?: (playing: boolean) => void
  getVideo: () => HTMLVideoElement | undefined
  setPendingSeek: (v: number) => void
  setPlaying: (v: boolean) => void
  setControlsVisible: (v: boolean) => void
}

export function handleVideoEnded(ctx: VideoEndedCtx) {
  const mode = ctx.playMode ?? 'single';
  const videoRef = ctx.getVideo();
  if (mode === 'single') {
    if (videoRef) {
      ctx.setPendingSeek(-1);
      videoRef.currentTime = 0;
      videoRef.play().catch(() => {});
      ctx.setPlaying(true);
      ctx.onPlayStateChange?.(true);
    }
    return;
  }
  if (ctx.onNextEpisode && (mode === 'loop' || mode === 'random' || (mode === 'sequence' && ctx.hasNext !== false))) {
    ctx.onNextEpisode();
    return;
  }
  if (mode === 'loop' && videoRef) {
    ctx.setPendingSeek(-1);
    videoRef.currentTime = 0;
    videoRef.play().catch(() => {});
    ctx.setPlaying(true);
    ctx.onPlayStateChange?.(true);
    return;
  }
  ctx.setPlaying(false);
  ctx.onPlayStateChange?.(false);
  ctx.onEnded?.();
  ctx.setControlsVisible(true);
}
