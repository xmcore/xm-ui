import { createSignal, createEffect, onSettled, type Accessor } from 'solid-js';
import {
  type AmbientPalette,
  brandFallbackPalette,
  extractPaletteFromVideoFrame,
  resolveAmbientPaletteFromCover,
} from '../components/NowPlaying/ambientPalette';

export interface UseVideoAmbientPaletteOptions {
  /** 主路 `<video>` 元素 */
  getVideo: () => HTMLVideoElement | undefined;
  playing: () => boolean;
  /** 纯音频文件：仅跟 poster / 封面，不做帧采样 */
  isAudio: () => boolean;
  poster?: () => string | undefined;
  /** 换片时重置氛围色缓存链 */
  mediaKey?: () => string | undefined;
  /** 视频帧取色间隔（毫秒） */
  intervalMs?: number;
}

const DEFAULT_FRAME_INTERVAL_MS = 30_000;

/**
 * 视频沉浸播控氛围色：音轨用 poster；视频在播放中按间隔采样当前帧，并支持 poster 冷启动。
 */
export function useVideoAmbientPalette(options: UseVideoAmbientPaletteOptions): Accessor<AmbientPalette> {
  const [palette, setPalette] = createSignal<AmbientPalette>(brandFallbackPalette());

  const bumpFromVideoFrame = () => {
    if (options.isAudio()) return;
    const video = options.getVideo();
    if (!video) return;
    const next = extractPaletteFromVideoFrame(video);
    if (next) setPalette(next);
  };

  createEffect(
    () => [options.mediaKey?.() ?? '', options.poster?.() ?? '', options.isAudio()] as const,
    ([mediaKey, poster, isAudio]) => {
      let active = true;
      const resolve = async () => {
        if (poster?.trim()) {
          const cacheKey = `poster:${mediaKey || poster}`;
          const p = await resolveAmbientPaletteFromCover(poster, cacheKey);
          if (active) setPalette({ ...p, source: 'poster' });
          return;
        }
        if (active) setPalette(brandFallbackPalette());
      };
      void resolve();
      if (!isAudio && options.playing()) {
        const t = window.setTimeout(() => {
          if (active) bumpFromVideoFrame();
        }, 800);
        return () => {
          active = false;
          clearTimeout(t);
        };
      }
      return () => {
        active = false;
      };
    },
  );

  createEffect(
    () => [options.playing(), options.isAudio()] as const,
    ([playing, isAudio]) => {
      if (!playing || isAudio) return;
      let active = true;
      const t = window.setTimeout(() => {
        if (active) bumpFromVideoFrame();
      }, 1500);
      return () => {
        active = false;
        clearTimeout(t);
      };
    },
  );

  onSettled(() => {
    const intervalMs = options.intervalMs ?? DEFAULT_FRAME_INTERVAL_MS;
    const timer = window.setInterval(() => {
      if (!options.playing() || options.isAudio()) return;
      if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(() => bumpFromVideoFrame(), { timeout: 3000 });
      } else {
        bumpFromVideoFrame();
      }
    }, intervalMs);
    return () => clearInterval(timer);
  });

  return palette;
}
