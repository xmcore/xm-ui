/// VideoCard 跨端首帧缩略图抽取与流端口就绪监听 Hook
import { createSignal, createMemo, createEffect, onSettled } from 'solid-js';
import {
  extractVideoThumbnail,
  getCachedVideoThumbnail,
  getCachedTauriStreamPort,
  subscribeTauriStreamPort,
  ensureTauriStreamPort,
} from '@xmcore/utils';
import { resolveVideoCardSource } from './helpers';

export interface UseVideoCardThumbnailOptions {
  getPath: () => string;
  getPreviewUrl: () => string | undefined;
  getCoverUrl: () => string | null | undefined;
  getCardRef: () => HTMLDivElement | undefined;
}

export function useVideoCardThumbnail(opts: UseVideoCardThumbnailOptions) {
  let observer: IntersectionObserver | null = null;
  let isMounted = true;
  let fetchingKey = '';

  const [streamPort, setStreamPort] = createSignal(getCachedTauriStreamPort());
  const [isVisible, setIsVisible] = createSignal(false);

  const resolvedSource = createMemo(() => {
    streamPort();
    return opts.getPreviewUrl() || resolveVideoCardSource(opts.getPath());
  });

  const initialThumb = () => {
    const cover = opts.getCoverUrl();
    if (cover) return cover;
    const p = opts.getPath();
    return p ? getCachedVideoThumbnail(p) : null;
  };

  const [thumbnail, setThumbnail] = createSignal<string | null>(initialThumb());
  const [isLoadingThumb, setIsLoadingThumb] = createSignal(!initialThumb());

  const fetchThumbnail = (path: string, source: string) => {
    if (!path || !source || !isMounted) return;
    const reqKey = `${path}::${source}`;
    if (fetchingKey === reqKey) return;
    const cached = getCachedVideoThumbnail(path);
    if (cached) {
      setThumbnail(cached);
      setIsLoadingThumb(false);
      return;
    }
    fetchingKey = reqKey;
    extractVideoThumbnail(path, source, { time: 0.5, width: 320, height: 180 })
      .then((thumb) => {
        if (!isMounted) return;
        if (thumb) setThumbnail(thumb);
        setIsLoadingThumb(false);
      })
      .catch(() => {
        if (isMounted) setIsLoadingThumb(false);
      })
      .finally(() => {
        if (fetchingKey === reqKey) fetchingKey = '';
      });
  };

  onSettled(() => {
    const unsubPort = subscribeTauriStreamPort((port) => setStreamPort(port));
    if (streamPort() <= 0) void ensureTauriStreamPort();

    const ref = opts.getCardRef();
    if (ref) {
      observer = new IntersectionObserver((entries) => {
        if (entries[0]?.isIntersecting && isMounted) {
          setIsVisible(true);
          observer?.disconnect();
          observer = null;
        }
      }, { rootMargin: '120px 0px' });
      observer.observe(ref);
    } else {
      setIsVisible(true);
    }

    return () => {
      isMounted = false;
      unsubPort();
      observer?.disconnect();
      observer = null;
    };
  });

  createEffect(
    () => ({
      visible: isVisible(),
      path: opts.getPath(),
      source: resolvedSource(),
      cover: opts.getCoverUrl(),
    }),
    ({ visible, path, source, cover }) => {
      if (cover) {
        setThumbnail(cover);
        setIsLoadingThumb(false);
        return;
      }
      if (visible && path && source && !thumbnail()) {
        fetchThumbnail(path, source);
      }
    },
  );

  return { resolvedSource, thumbnail, isLoadingThumb };
}
