/**
 * 预览主图的拖出适配。驱动未安装时全部空转，切图和平移保持原样。
 */
import { createEffect, createSignal, onCleanup } from '../../utils/solidCompat';
import {
  captureImagePoster,
  isOverlayImageUrl,
  photoDetachDriver,
  type PhotoDetachHandle,
  type PhotoDetachImage,
  type PhotoDetachPayload,
  type PhotoDetachState,
  type PhotoHoldHint,
} from './photoDetach';

export interface UsePreviewPhotoDetachOptions {
  enabled: () => boolean;
  getImage: () => HTMLImageElement | undefined;
  /** 画廊父级。拖出矩形按它取，桌面上继续放这一整组 */
  getAnchor?: () => HTMLElement | undefined;
  url: () => string;
  filename: () => string;
  getGallery?: () => PhotoDetachImage[];
  getIndex?: () => number;
  getLoop?: () => boolean;
  getHints?: () => PhotoHoldHint[];
  getExtra?: () => Partial<PhotoDetachPayload>;
  onAction?: (action: string) => void;
}

export function usePreviewPhotoDetach(opts: UsePreviewPhotoDetachOptions) {
  const [phase, setPhase] = createSignal<PhotoDetachState>('docked');
  const [offset, setOffset] = createSignal({ x: 0, y: 0 });
  let handle: PhotoDetachHandle | null = null;
  let handleUrl = '';

  const overlaySlideUrl = (url: string): string => {
    const raw = url.trim();
    if (!raw) return '';
    if (isOverlayImageUrl(raw)) return raw;
    const root = opts.getAnchor?.();
    if (!root) return '';
    const nodes = root.querySelectorAll('img');
    for (let i = 0; i < nodes.length; i++) {
      const img = nodes[i];
      const src = img.getAttribute('src') || '';
      if (src !== raw && img.src !== raw && img.currentSrc !== raw) continue;
      return captureImagePoster(img) || '';
    }
    return '';
  };

  const buildPayload = (): PhotoDetachPayload => {
    const filename = opts.filename();
    const raw = opts.getGallery?.() || [];
    const images = raw
      .map((item) => ({ url: overlaySlideUrl(item.url), filename: item.filename }))
      .filter((item) => item.url);
    const current = overlaySlideUrl(opts.url()) || captureImagePoster(opts.getImage()) || '';
    const slides = images.length ? images : (current ? [{ url: current, filename }] : []);
    const found = current ? slides.findIndex((item) => item.url === current) : -1;
    const index = found >= 0 ? found : Math.max(0, Math.min(Math.max(slides.length - 1, 0), opts.getIndex?.() ?? 0));
    return {
      imageUrl: slides[index]?.url || current,
      filename: slides[index]?.filename || filename,
      images: slides,
      index,
      loop: opts.getLoop?.() ?? false,
      ...(opts.getExtra?.() || {}),
    };
  };

  const ensure = () => {
    const driver = photoDetachDriver();
    if (!driver || !opts.enabled()) return null;
    const url = opts.url();
    if (handle && handleUrl !== url) {
      handle.dispose();
      handle = null;
      setPhase('docked');
      setOffset({ x: 0, y: 0 });
    }
    if (handle) return handle;
    handleUrl = url;
    handle = driver({
      getElement: () => opts.getAnchor?.() || opts.getImage(),
      getPayload: buildPayload,
      getPoster: () => captureImagePoster(opts.getImage()),
      getHints: () => opts.getHints?.() ?? [],
      onAction: (action) => opts.onAction?.(action),
      onState: setPhase,
      onOffset: (x, y) => setOffset((prev) => (prev.x === x && prev.y === y ? prev : { x, y })),
    });
    return handle;
  };

  createEffect(
    () => JSON.stringify(opts.getExtra?.() || {}),
    () => {
      if (phase() === 'detached' || phase() === 'pending') handle?.update();
    },
  );

  onCleanup(() => {
    handle?.dispose();
    handle = null;
  });

  return {
    enabled: () => opts.enabled() && !!photoDetachDriver(),
    phase,
    offset,
    lifted: () => {
      const s = phase();
      return s === 'armed' || s === 'pending';
    },
    away: () => {
      const s = phase();
      return s === 'detached' || s === 'returning';
    },
    onPointerDown: (e: PointerEvent) => ensure()?.onPointerDown(e),
    recall: () => handle?.recall(),
  };
}
