import { createEffect, createSignal } from 'solid-js';
import { captureVideoFrame } from './videoFrameCover';

/** 与粒子换型同级：播放中每 4 秒换当前帧；首帧由调用方在 loadeddata 时 snap。 */
const COVER_REFRESH_MS = 4000;

export function useVideoFrameCover(
  getVideo: () => HTMLVideoElement | undefined,
  playing: () => boolean,
  src: () => string,
  fallback: () => string | undefined,
) {
  const [shot, setShot] = createSignal<string | undefined>();
  const snap = () => {
    const video = getVideo();
    if (!video) return;
    const next = captureVideoFrame(video);
    if (next) setShot(next);
  };
  createEffect(src, () => setShot(undefined));
  createEffect(playing, (on) => {
    if (!on) return;
    const timer = window.setInterval(snap, COVER_REFRESH_MS);
    return () => window.clearInterval(timer);
  });
  return { cover: () => shot() || fallback(), snap };
}
