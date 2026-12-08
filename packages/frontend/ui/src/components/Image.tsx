import { createSignal, createMemo, createEffect, onSettled, Show } from 'solid-js';
import type { JSX } from '@solidjs/web';
import { filePreview } from './FilePreview';

export interface ImageProps {
  /** 图片资源链接 */
  src?: string;
  /** 替代文本 (也会在占位/预览时作为默认文本) */
  alt?: string;
  /** 图片填充模式，默认 'cover' */
  fit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
  /** 宽高比，如 '3/4', '16/9', '1/1', '4/3' 或纯数值 */
  aspectRatio?: string | number;
  /** 圆角规格，默认继承 */
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
  /** 是否开启原生懒加载，默认 true */
  lazy?: boolean;
  /** 是否开启本地 CacheStorage 离线持久化加速与失效自愈，默认 true */
  offlineCache?: boolean;
  /** 加载中超时转失败（毫秒），默认 4500；本地附图表可与视频并发时适当加大 */
  loadTimeoutMs?: number;
  /** 防盗链策略，默认 'no-referrer' (防各大平台 CDN 403 阻断) */
  referrerPolicy?: ReferrerPolicy;
  /** 跨域配置 */
  crossOrigin?: 'anonymous' | 'use-credentials' | '';
  /** 是否允许拖拽，默认 false */
  draggable?: boolean;
  /** 失败占位图标，默认 'i-carbon-image' */
  fallbackIcon?: string;
  /** 失败占位辅助文本 (默认不喧宾夺主) */
  fallbackText?: string;
  /** 自定义失败占位组件或备用图片 URL */
  fallback?: JSX.Element | string;
  /** 自定义加载中骨架占位组件 */
  loadingPlaceholder?: JSX.Element;
  /** 是否开启点击调用生态全屏预览器 filePreview，默认 false */
  preview?: boolean;
  /** 自定义预览图地址 (默认同 src) */
  previewSrc?: string;
  /** 自定义预览文件名称/标题 */
  previewTitle?: string;
  /** 切换图片 src 时，在新图加载完成前使用上一张已加载图片作为高斯模糊背景 */
  blurPreviousOnChange?: boolean;
  /** 外层容器自定义 class */
  class?: string;
  /** 内层 <img> 标签自定义 class */
  imageClass?: string;
  /** 外层容器自定义 style */
  style?: JSX.CSSProperties | string;
  /** 加载成功回调 */
  onLoad?: (e: Event) => void;
  /** 加载失败回调 */
  onError?: (e: Event) => void;
  /** 点击回调 */
  onClick?: (e: MouseEvent) => void;
}

const RADIUS_MAP: Record<string, string> = {
  none: 'rounded-none', sm: 'rounded-sm', md: 'rounded-md', lg: 'rounded-lg',
  xl: 'rounded-xl', '2xl': 'rounded-2xl', full: 'rounded-full',
};

const OBJECT_FIT_MAP: Record<string, string> = {
  cover: 'object-cover', contain: 'object-contain', fill: 'object-fill',
  none: 'object-none', 'scale-down': 'object-scale-down',
};

const UI_IMAGE_CACHE_NAME = 'xm_ui_image_cache_v1';
const uiMemoryUrlCache = new Map<string, string>();

export function Image(props: ImageProps) {
  const [status, setStatus] = createSignal<'loading' | 'loaded' | 'error'>('loading');
  const [asyncCachedSrc, setAsyncCachedSrc] = createSignal<string>('');
  const [retryCount, setRetryCount] = createSignal<number>(0);
  const [lastLoadedSrc, setLastLoadedSrc] = createSignal<string>('');
  let imgEl: HTMLImageElement | undefined;
  let loadTimeoutTimer: ReturnType<typeof setTimeout> | undefined;

  const markLoaded = (srcValue?: string) => {
    setStatus('loaded');
    const resolved = srcValue || displaySrc() || props.src || '';
    if (resolved) setLastLoadedSrc(resolved);
  };

  const sameResource = (el: HTMLImageElement, src: string) => el.currentSrc === src || el.getAttribute('src') === src
    || (() => { try { return el.currentSrc === new URL(src, window.location.href).href; } catch { return false; } })();

  const adoptDecoded = (expected?: string) => {
    const el = imgEl;
    const src = expected ?? props.src;
    if (!el || !src || !el.complete || el.naturalWidth <= 0 || !sameResource(el, src)) return false;
    if (loadTimeoutTimer) clearTimeout(loadTimeoutTimer);
    markLoaded(el.currentSrc || src);
    return true;
  };

  const displaySrc = createMemo(() => {
    const src = props.src;
    if (!src) return '';
    if (retryCount() > 0) {
      const sep = src.includes('?') ? '&' : '?';
      return `${src}${sep}force_reload=1&_t=${Date.now()}`;
    }
    if (props.offlineCache !== false && src.startsWith('http')) {
      const memoryCached = uiMemoryUrlCache.get(src);
      if (memoryCached) return memoryCached;
    }
    const cached = asyncCachedSrc();
    if (cached) return cached;
    return src;
  });

  createEffect(
    () => props.src,
    (currentSrc) => {
      setAsyncCachedSrc('');
      if (loadTimeoutTimer) clearTimeout(loadTimeoutTimer);
      if (!currentSrc) {
        setStatus('error');
        return;
      }
      if (adoptDecoded(currentSrc)) return;
      setStatus('loading');
      queueMicrotask(() => adoptDecoded(currentSrc));
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => adoptDecoded(currentSrc));

      if (typeof window !== 'undefined') {
        const ms = props.loadTimeoutMs ?? 4500;
        loadTimeoutTimer = setTimeout(() => {
          if (adoptDecoded(currentSrc)) return;
          if (status() === 'loading' && props.src === currentSrc) setStatus('error');
        }, ms);
      }

      if (props.offlineCache !== false && currentSrc.startsWith('http')) {
        if (uiMemoryUrlCache.has(currentSrc)) {
          return;
        }
        if (typeof window !== 'undefined' && 'caches' in window) {
          window.caches.open(UI_IMAGE_CACHE_NAME).then((cache) => {
            return cache.match(currentSrc).then((cachedRes) => {
              if (cachedRes && props.src === currentSrc) {
                return cachedRes.blob().then((blob) => {
                  const blobUrl = URL.createObjectURL(blob);
                  uiMemoryUrlCache.set(currentSrc, blobUrl);
                  setAsyncCachedSrc(blobUrl);
                });
              }
            });
          }).catch(() => {});
        }
      }
    }
  );

  onSettled(() => {
    adoptDecoded();
    return () => { if (loadTimeoutTimer) clearTimeout(loadTimeoutTimer); };
  });

  const handleLoad = (e: Event) => {
    if (loadTimeoutTimer) clearTimeout(loadTimeoutTimer);
    markLoaded((e.currentTarget as HTMLImageElement | null)?.currentSrc);
    props.onLoad?.(e);
  };

  const handleError = (e: Event) => {
    const src = props.src;
    // 网络异常/CDN 签名过期时，尝试从本地离线 CacheStorage 中自愈恢复
    if (props.offlineCache !== false && src && src.startsWith('http') && typeof window !== 'undefined' && 'caches' in window) {
      window.caches.open(UI_IMAGE_CACHE_NAME).then((cache) => cache.match(src)).then((cachedRes) => {
        if (!cachedRes) { setStatus('error'); props.onError?.(e); return; }
        return cachedRes.blob().then((blob) => {
          const blobUrl = URL.createObjectURL(blob);
          uiMemoryUrlCache.set(src, blobUrl);
          setAsyncCachedSrc(blobUrl);
          markLoaded(blobUrl);
        });
      }).catch(() => { setStatus('error'); props.onError?.(e); });
      return;
    }

    setStatus('error');
    props.onError?.(e);
  };

  const handleClick = (e: MouseEvent) => {
    if (props.preview && props.src && status() !== 'error') {
      filePreview.open({
        items: [{
          filename: props.previewTitle || props.alt || '图片预览',
          url: props.previewSrc || props.src,
          fileType: 'image',
        }],
        initialIndex: 0,
      });
    }
    props.onClick?.(e);
  };

  const getContainerStyle = (): JSX.CSSProperties | string | undefined => {
    if (props.aspectRatio) {
      const ratioStyle = { 'aspect-ratio': String(props.aspectRatio) };
      if (typeof props.style === 'object') return { ...props.style, ...ratioStyle };
      return `${props.style || ''}; aspect-ratio: ${props.aspectRatio}`;
    }
    return props.style;
  };

  const showBlurBackdrop = () => Boolean(
    props.blurPreviousOnChange && status() === 'loading' && lastLoadedSrc() && lastLoadedSrc() !== displaySrc(),
  );

  return (
    <div
      class={`relative overflow-hidden inline-flex items-center justify-center bg-gray-100 select-none transition-all ${
        props.radius ? RADIUS_MAP[props.radius] || '' : ''
      } ${props.preview ? 'cursor-pointer group' : ''} ${props.class || ''}`}
      title={props.preview ? (props.previewTitle || props.alt || '点击全屏预览图片') : undefined}
      style={getContainerStyle()}
      onClick={handleClick}
    >
      <Show when={showBlurBackdrop()}>
        <img
          src={lastLoadedSrc()}
          alt=""
          aria-hidden="true"
          class={`absolute inset-0 w-full h-full pointer-events-none select-none scale-108 ${OBJECT_FIT_MAP[props.fit || 'cover'] || 'object-cover'}`}
          style={{ filter: 'blur(24px)' }}
          referrerpolicy={props.referrerPolicy ?? 'no-referrer'}
        />
      </Show>

      <Show when={status() === 'loading' && !showBlurBackdrop()}>
        <Show
          when={props.loadingPlaceholder}
          fallback={
            <div class="absolute inset-0 flex items-center justify-center bg-gray-100 animate-pulse text-gray-300">
              <span class={`${props.fallbackIcon || 'i-carbon-image'} text-2xl transition-transform duration-300`} />
            </div>
          }
        >
          {props.loadingPlaceholder}
        </Show>
      </Show>

      <Show when={props.src && status() !== 'error'}>
        <img
          ref={imgEl}
          src={displaySrc()}
          alt={props.alt || ''}
          class={`w-full h-full block transition-opacity duration-300 ${
            OBJECT_FIT_MAP[props.fit || 'cover'] || 'object-cover'
          } ${status() === 'loaded' ? 'opacity-100' : 'opacity-0'} ${props.imageClass || ''}`}
          loading={props.lazy === false ? 'eager' : 'lazy'}
          referrerpolicy={props.referrerPolicy ?? 'no-referrer'}
          crossorigin={props.crossOrigin}
          draggable={props.draggable ?? false}
          onLoad={handleLoad}
          onError={handleError}
        />
      </Show>

      <Show when={props.preview && status() !== 'error'}>
        <div class="absolute inset-0 bg-[rgba(0,0,0,0.25)] opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none">
          <span class="w-6 h-6 rounded-full bg-[rgba(255,255,255,0.9)] text-gray-800 flex items-center justify-center shadow-xs">
            <span class="i-carbon-zoom-in text-xs" />
          </span>
        </div>
      </Show>

      <Show when={status() === 'error'}>
        <Show
          when={typeof props.fallback === 'string' && props.fallback.length > 0}
          fallback={props.fallback ?? (
            <div
              class="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 bg-gray-50 border border-dashed border-gray-200 text-gray-300 cursor-pointer hover:bg-gray-100 transition-colors"
              title="图片加载失败，点击重试"
              onClick={(e) => { e.stopPropagation(); setStatus('loading'); setRetryCount((c) => c + 1); }}
            >
              <span class={`${props.fallbackIcon || 'i-carbon-image'} text-2xl text-gray-400 shrink-0`} />
              <Show when={props.fallbackText !== undefined ? props.fallbackText : props.alt}>
                {(text) => <span class="text-[10px] text-gray-400 font-sans tracking-tight text-center truncate max-w-full px-1">{text()}</span>}
              </Show>
            </div>
          )}
        >
          <img
            src={props.fallback as string}
            alt={props.alt || ''}
            class={`w-full h-full block ${OBJECT_FIT_MAP[props.fit || 'cover'] || 'object-cover'} ${props.imageClass || ''}`}
            referrerpolicy={props.referrerPolicy ?? 'no-referrer'}
          />
        </Show>
      </Show>
    </div>
  );
}
