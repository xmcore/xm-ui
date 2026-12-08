import { convertFileSrc } from '@tauri-apps/api/core';
export {
  DEFAULT_PARTICLE_COLOR,
  extractDominantColor,
  getAestheticFallbackBackground,
  resolveAmbientPaletteFromCover,
  brandFallbackPalette,
  type AmbientPalette,
  type AmbientPaletteSource,
} from './ambientPalette';

// 🌟 全局已就绪图片显存/内存缓存池，杜绝同一张图片二次挂载时重新网络请求或白屏闪烁
export const globalLoadedImageCache = new Set<string>();

/**
 * 智能异步无感图片预加载器
 */
export function preloadCoverImage(url: string, onReady: (loadedUrl: string) => void): () => void {
  if (!url || url.trim() === '' || url === 'NO_COVER') return () => {};
  const trimmed = url.trim();

  if (trimmed.startsWith('data:') || trimmed.startsWith('blob:') || globalLoadedImageCache.has(trimmed)) {
    globalLoadedImageCache.add(trimmed);
    onReady(trimmed);
    return () => {};
  }

  let cancelled = false;
  const img = new Image();
  img.referrerPolicy = 'no-referrer';
  img.onload = () => {
    if (cancelled) return;
    globalLoadedImageCache.add(trimmed);
    onReady(trimmed);
  };
  img.onerror = () => {
    if (cancelled) return;
    if (trimmed.includes('asset.localhost/')) {
      try {
        const rawPath = decodeURIComponent(trimmed.split('asset.localhost/')[1] || '').replace(/^\/+/, '');
        if (typeof window !== 'undefined' && (window as any).__TAURI_INTERNALS__?.invoke) {
          (window as any).__TAURI_INTERNALS__.invoke('read_track_cover', { filePath: rawPath })
            .then((b64: string | null) => {
              if (!cancelled && b64) {
                globalLoadedImageCache.add(b64);
                globalLoadedImageCache.add(trimmed);
                onReady(b64);
              }
            })
            .catch(() => {});
        }
      } catch { /* noop */ }
    }
  };
  img.src = trimmed;

  return () => {
    cancelled = true;
    img.onload = null;
    img.onerror = null;
  };
}

export function resolveCoverUrl(url?: string): string | undefined {
  if (!url || typeof url !== 'string' || url.trim() === '') return undefined;
  const trimmed = url.trim();
  if (trimmed === 'NO_COVER' || trimmed === 'undefined' || trimmed === 'null') return undefined;

  if (
    trimmed.startsWith('data:') ||
    trimmed.startsWith('blob:') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('asset://') ||
    trimmed.startsWith('./')
  ) {
    return trimmed;
  }

  if (trimmed.startsWith('/')) {
    const lower = trimmed.toLowerCase();
    if (
      lower.startsWith('/storage/') ||
      lower.startsWith('/data/') ||
      lower.startsWith('/sdcard/') ||
      lower.startsWith('/var/') ||
      lower.startsWith('/tmp/') ||
      lower.startsWith('/users/') ||
      lower.startsWith('/home/')
    ) {
      try {
        return convertFileSrc(trimmed);
      } catch {
        return trimmed;
      }
    }
    return trimmed;
  }

  if (trimmed.startsWith('file://')) {
    let cleanPath = trimmed.replace(/^file:\/\/\/?/, '');
    try {
      cleanPath = decodeURIComponent(cleanPath);
    } catch { /* noop */ }
    try {
      return convertFileSrc(cleanPath);
    } catch {
      return trimmed;
    }
  }

  try {
    return convertFileSrc(trimmed);
  } catch {
    return trimmed;
  }
}

/** 唱片封面解析：显式 coverUrl 优先，其次从 track 的常见封面字段里取 */
export function resolveDiscCoverUrl(coverUrl?: string, track?: any): string | undefined {
  if (coverUrl && typeof coverUrl === 'string' && coverUrl.trim() !== '') return resolveCoverUrl(coverUrl);
  if (!track) return undefined;
  const t = track;
  const direct = t.coverUrl || t.cover || t.cover_path || t.picUrl || t.picture || t.artwork || t.albumArt || t.al?.picUrl || t.album?.coverUrl || t.al?.pic_str;
  return direct && typeof direct === 'string' && direct.trim() !== '' ? resolveCoverUrl(direct) : undefined;
}
