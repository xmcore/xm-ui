import { createSignal } from 'solid-js';

export interface KeyboardSquareTrack {
  id: string;
  title: string;
  author?: string;
  audioUrl: string;
  coverUrl?: string;
  duration?: number;
}

export interface KeyboardSquareTrackPageParams {
  offset: number;
  limit: number;
  search?: string;
}

export interface KeyboardSquareTrackPageResult {
  items: KeyboardSquareTrack[];
  hasMore: boolean;
}

export type KeyboardSquareTrackLoader = (
  params: KeyboardSquareTrackPageParams,
) => Promise<KeyboardSquareTrackPageResult>;

const MUSIC_LOADER_GLOBAL_KEY = '__XM_UI_KEYBOARD_MUSIC_LOADER__';
const [loaderRevision, setLoaderRevision] = createSignal(0);

/**
 * 注册键盘伴奏广场音乐分页加载器（由 @xm/echo-core 或业务产品注入，避免 @xmcore/ui 耦合业务接口）
 */
export function registerKeyboardMusicLoader(loader: KeyboardSquareTrackLoader): void {
  (globalThis as Record<string, unknown>)[MUSIC_LOADER_GLOBAL_KEY] = loader;
  setLoaderRevision((v) => v + 1);
}

/**
 * 获取已注册的广场音乐分页加载器（带响应式订阅）
 */
export function getKeyboardMusicLoader(): KeyboardSquareTrackLoader | null {
  loaderRevision();
  const fn = (globalThis as Record<string, unknown>)[MUSIC_LOADER_GLOBAL_KEY];
  return typeof fn === 'function' ? (fn as KeyboardSquareTrackLoader) : null;
}
