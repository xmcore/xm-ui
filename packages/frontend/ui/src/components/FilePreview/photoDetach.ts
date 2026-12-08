/**
 * 图片预览「长按拖到桌面」契约。实现在 `@xm/pet-drag/ui` 的 `installPhotoPreviewDetach()`。
 * 未安装驱动时预览行为不变。
 */
import { createSignal } from '../../utils/solidCompat';

/** 桌面悬浮会话 kind，叠加层用它画一张照片 */
export const PHOTO_DETACH_KIND = 'xm-photo';

/**
 * 预览切图长按是 350ms。拖到桌面再久一截，短按滑动、放大后切图都先走原来的手势。
 */
export const PHOTO_PREVIEW_HOLD_MS = 1200;

export type PhotoDetachState = 'docked' | 'armed' | 'pending' | 'detached' | 'returning';

export interface PhotoDetachImage {
  url: string;
  filename?: string;
}

export interface PhotoDetachPayload {
  imageUrl: string;
  filename?: string;
  /** 整组画廊。桌面悬浮件用它做和窗口里一样的左右滑动 */
  images?: PhotoDetachImage[];
  index?: number;
  loop?: boolean;
  /** 跟画面一起上桌面的标题 */
  caption?: string;
  /** 这块悬浮件自带标题、数量点和播控，跨窗口不能丢掉 */
  stageChrome?: boolean;
  /** 列表序号，和画廊 index 分开 */
  feedIndex?: number;
  feedTotal?: number;
  videoPlayUrl?: string;
  videoPath?: string;
  isPlaying?: boolean;
  playbackTime?: number;
  duration?: number;
  progress?: number;
  playMode?: 'sequence' | 'loop' | 'random' | 'single';
  volume?: number;
  isMuted?: boolean;
  isFavorite?: boolean;
}

export interface PhotoHoldHint {
  holdMs: number;
  label: string;
}

export interface PhotoDetachBinding {
  getElement: () => HTMLElement | undefined;
  getPayload: () => PhotoDetachPayload;
  getPoster?: () => string | null;
  /** 指针中心功能圈。多项从内圈到外圈按住的越久 */
  getHints?: () => PhotoHoldHint[];
  onAction?: (action: string) => void;
  onState: (state: PhotoDetachState) => void;
  onOffset: (dx: number, dy: number) => void;
}

export interface PhotoDetachHandle {
  onPointerDown: (e: PointerEvent) => void;
  recall: () => void;
  update: () => void;
  dispose: () => void;
}

export type PhotoDetachDriver = (binding: PhotoDetachBinding) => PhotoDetachHandle;

const [driver, setDriver] = createSignal<PhotoDetachDriver | null>(null);

export const photoDetachDriver = driver;

export function registerPhotoDetachDriver(next: PhotoDetachDriver | null): () => void {
  setDriver(() => next);
  return () => {
    if (driver() === next) setDriver(() => null);
  };
}

/** 叠加层能直接打开的地址。blob 只活在主窗口，不能当桌面图地址。 */
export function isOverlayImageUrl(url: string): boolean {
  const raw = url.trim();
  if (!raw || raw.startsWith('blob:')) return false;
  return /^(https?:|data:|asset:|tauri:)/i.test(raw);
}

export function captureImagePoster(img: HTMLImageElement | undefined | null): string | null {
  if (!img || img.naturalWidth < 2 || img.naturalHeight < 2) return null;
  try {
    const maxW = 960;
    const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch {
    return null;
  }
}
