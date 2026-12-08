import { applyPendingSeek } from './progressiveSeek';

export function restoreVideoSeek(el: HTMLVideoElement, pendingSeekSec: number, onApplied?: (t: number) => void) {
  if (applyPendingSeek(el, pendingSeekSec)) {
    onApplied?.(el.currentTime);
    if (Math.abs(el.currentTime - pendingSeekSec) < 1.5) return -1;
  }
  return pendingSeekSec;
}

export function seekVideoToPercent(
  videoRef: HTMLVideoElement | undefined,
  duration: number,
  percent: number,
  onSeekPosition?: (t: number, d: number) => void,
): number {
  if (!videoRef || !duration) return -1;
  const target = percent * duration;
  try {
    videoRef.currentTime = target;
  } catch {
    /* 未缓冲区间 */
  }
  onSeekPosition?.(target, duration);
  return target;
}

export function seekVideoRelative(
  videoRef: HTMLVideoElement | undefined,
  duration: number,
  seconds: number,
  onSeekPosition?: (t: number, d: number) => void,
): number {
  if (!videoRef) return -1;
  const target = Math.max(0, Math.min(duration, videoRef.currentTime + seconds));
  try {
    videoRef.currentTime = target;
  } catch {
    /* ignore */
  }
  onSeekPosition?.(target, duration);
  return target;
}
