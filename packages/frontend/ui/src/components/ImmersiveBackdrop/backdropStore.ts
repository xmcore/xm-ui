/**
 * backdropStore.ts — 全景沉浸式背景全局状态中枢
 * 支持跨页面无缝穿透：影视详情、音乐播放、相册沉浸等场景
 */
import { createSignal, onCleanup, createEffect, createTrackedEffect } from '../../utils/solidCompat';

export interface ImmersiveBackdropConfig {
  url?: string | null;
  mode?: 'banner' | 'fullscreen';
  height?: string;
  blur?: number;
  brightness?: number;
  saturate?: number;
  overlay?: 'cinematic' | 'dim' | 'none';
}

export const DEFAULT_BANNER_HEIGHT = 'calc(var(--shell-bar-height, 32px) + 380px)';

export const [currentBackdrop, setCurrentBackdrop] = createSignal<string | null>(null);
export const [backdropHeight, setBackdropHeight] = createSignal<string>(DEFAULT_BANNER_HEIGHT);
export const [backdropBlur, setBackdropBlur] = createSignal<number>(0);
export const [backdropBrightness, setBackdropBrightness] = createSignal<number>(1);
export const [backdropSaturate, setBackdropSaturate] = createSignal<number>(1);
export const [backdropMode, setBackdropMode] = createSignal<'banner' | 'fullscreen'>('banner');
export const [backdropOverlay, setBackdropOverlay] = createSignal<'cinematic' | 'dim' | 'none'>('cinematic');

/**
 * 设置全局沉浸背景
 */
export function setImmersiveBackdrop(
  optionsOrUrl: string | null | ImmersiveBackdropConfig,
  customHeight?: string
) {
  if (typeof optionsOrUrl === 'string' || optionsOrUrl === null) {
    setCurrentBackdrop(optionsOrUrl);
    if (customHeight !== undefined) {
      setBackdropHeight(customHeight);
    }
  } else {
    if (optionsOrUrl.url !== undefined) setCurrentBackdrop(optionsOrUrl.url);
    if (optionsOrUrl.height !== undefined) setBackdropHeight(optionsOrUrl.height);
    if (optionsOrUrl.blur !== undefined) setBackdropBlur(optionsOrUrl.blur);
    if (optionsOrUrl.brightness !== undefined) setBackdropBrightness(optionsOrUrl.brightness);
    if (optionsOrUrl.saturate !== undefined) setBackdropSaturate(optionsOrUrl.saturate);
    if (optionsOrUrl.mode !== undefined) setBackdropMode(optionsOrUrl.mode);
    if (optionsOrUrl.overlay !== undefined) setBackdropOverlay(optionsOrUrl.overlay);
  }
}

/**
 * 清除全局沉浸背景
 */
export function clearImmersiveBackdrop() {
  setCurrentBackdrop(null);
  setBackdropBlur(0);
  setBackdropBrightness(1);
  setBackdropSaturate(1);
}

/**
 * 响应式 Hook：在页面组件挂载时自动应用沉浸背景，卸载时自动还原
 */
export function useImmersiveBackdrop(
  configAccessor: () => string | null | ImmersiveBackdropConfig
) {
  createTrackedEffect(() => {
    const config = configAccessor();
    setImmersiveBackdrop(config);
  });

  onCleanup(() => {
    clearImmersiveBackdrop();
  });
}
