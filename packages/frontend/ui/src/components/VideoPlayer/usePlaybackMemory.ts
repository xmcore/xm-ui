/**
 * VideoPlayer 断点续播：加载记忆 + 周期落盘
 */
import { createTrackedEffect } from '../../utils/solidCompat';
import { pickResumeSeconds, savePlaybackMemory } from './playbackMemory';

export function usePlaybackMemory(options: {
  memoryKey: () => string | undefined;
  resumeAtSeconds: () => number | undefined;
  src: () => string | undefined;
  getVideo: () => HTMLVideoElement | undefined;
  getDuration: () => number;
  setPendingSeek: (sec: number) => void;
}) {
  createTrackedEffect(() => {
    const key = options.memoryKey();
    const src = options.src();
    const resumeAt = options.resumeAtSeconds();
    if (!key || !src) return;
    const seek = pickResumeSeconds(key, resumeAt);
    if (seek >= 0) options.setPendingSeek(seek);
  });

  let saveTimer: ReturnType<typeof setInterval> | undefined;
  createTrackedEffect(() => {
    const key = options.memoryKey();
    if (!key) return;
    saveTimer = setInterval(() => {
      const v = options.getVideo();
      if (!v || v.paused || v.currentTime < 8) return;
      const d = v.duration || options.getDuration();
      if (d > 0) savePlaybackMemory(key, v.currentTime, d);
    }, 2000);
    return () => {
      if (saveTimer) clearInterval(saveTimer);
      saveTimer = undefined;
      const v = options.getVideo();
      const t = v?.currentTime ?? 0;
      const d = v?.duration || options.getDuration();
      if (t > 0 && d > 0) savePlaybackMemory(key, t, d);
    };
  });
}
