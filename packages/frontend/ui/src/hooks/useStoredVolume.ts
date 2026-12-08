/**
 * useStoredVolume.ts — 全生态通用音量状态持久化与多实例同步管理器
 * 
 * 核心功能：
 * 1. 自动同步 localStorage 本地记忆（具备健壮的异常降级与非法值自愈能力）；
 * 2. 智能派生 Key 规则（完全兼容各产品历史独立 key，如 某内部产品、xm_player，亦支持全生态共享默认 key）；
 * 3. 跨组件 / 跨标签页双向联动广播（storage 与 CustomEvent 零延时响应）；
 * 4. 遵循单文件 ≤ 300 行架构红线规范。
 */

import { createSignal, createMemo, onCleanup } from '../utils/solidCompat';

export const DEFAULT_ECOSYSTEM_VOLUME = 0.85;
export const DEFAULT_VOLUME_STORAGE_KEY = 'xm_ecosystem_volume';
export const DEFAULT_MUTED_STORAGE_KEY = 'xm_ecosystem_muted';

export interface StoredVolumeOptions {
  /**
   * 存储键名。
   * - 不传时默认使用全生态统一键名 `xm_ecosystem_volume`；
   * - 传入产品名前缀（如 `某内部产品` 或 `某产品`）将智能派生对应 volume 与 muted 键名；
   * - 亦可直接传入完整键名（如 `某内部产品-volume`）。
   */
  storageKey?: string;
  /** 静音存储键名（可选，不传时基于 storageKey 自动推断） */
  mutedStorageKey?: string;
  /** 默认初始音量 (0.0 ~ 1.0)，缺省为 0.85 */
  defaultVolume?: number;
  /** 默认初始静音状态，缺省为 false */
  defaultMuted?: boolean;
  /** 是否监听跨组件与多窗口/标签页同步事件，缺省为 true */
  syncAcrossTabs?: boolean;
}

export interface StoredVolumeResult {
  /** 响应式音量数值访问器 (0.0 ~ 1.0) */
  volume: () => number;
  /** 响应式静音状态访问器 */
  isMuted: () => boolean;
  /** 响应式有效音量数值（静音时恒为 0，否则为 volume()） */
  effectiveVolume: () => number;
  /** 设置音量 (自动限幅在 0~1，默认大于 0 时自动解除静音) */
  setVolume: (val: number, autoUnmute?: boolean) => void;
  /** 设置静音状态 */
  setIsMuted: (muted: boolean) => void;
  /** 切换静音状态 */
  toggleMute: () => void;
}

/** 智能推导 volume 与 muted 存储键名 */
export function resolveStorageKeys(storageKey?: string, customMutedKey?: string): { volKey: string; muteKey: string } {
  if (!storageKey) {
    return {
      volKey: DEFAULT_VOLUME_STORAGE_KEY,
      muteKey: customMutedKey || DEFAULT_MUTED_STORAGE_KEY,
    };
  }
  if (customMutedKey) {
    return { volKey: storageKey, muteKey: customMutedKey };
  }
  if (storageKey.includes('volume')) {
    return {
      volKey: storageKey,
      muteKey: storageKey.replace('volume', 'muted'),
    };
  }
  const sep = storageKey.includes('-') ? '-' : '_';
  return {
    volKey: `${storageKey}${sep}volume`,
    muteKey: `${storageKey}${sep}muted`,
  };
}

/** 读取已持久化的音量值 (SSR 及异常场景安全) */
export function getSavedVolume(storageKey = DEFAULT_VOLUME_STORAGE_KEY, fallback = DEFAULT_ECOSYSTEM_VOLUME): number {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = localStorage.getItem(storageKey);
    if (val !== null) {
      const num = parseFloat(val);
      if (!isNaN(num) && num >= 0 && num <= 1) {
        return Math.round(num * 100) / 100;
      }
    }
  } catch {}
  return fallback;
}

/** 持久化保存音量值 */
export function saveVolume(vol: number, storageKey = DEFAULT_VOLUME_STORAGE_KEY): void {
  if (typeof window === 'undefined') return;
  try {
    const clamped = Math.max(0, Math.min(1, Math.round(vol * 100) / 100));
    localStorage.setItem(storageKey, String(clamped));
  } catch {}
}

/** 读取已持久化的静音状态 */
export function getSavedMuted(storageKey = DEFAULT_MUTED_STORAGE_KEY, fallback = false): boolean {
  if (typeof window === 'undefined') return fallback;
  try {
    const val = localStorage.getItem(storageKey);
    if (val !== null) {
      return val === 'true';
    }
  } catch {}
  return fallback;
}

/** 持久化保存静音状态 */
export function saveMuted(muted: boolean, storageKey = DEFAULT_MUTED_STORAGE_KEY): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(storageKey, String(Boolean(muted)));
  } catch {}
}

function dispatchVolumeSyncEvent(detail: { key: string; volume?: number; isMuted?: boolean }) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent('xm-volume-sync', { detail }));
  } catch {}
}

/**
 * useStoredVolume — 通用音量状态管理 Hook
 */
export function useStoredVolume(options: StoredVolumeOptions = {}): StoredVolumeResult {
  const defaultVol = options.defaultVolume ?? DEFAULT_ECOSYSTEM_VOLUME;
  const defaultMuted = options.defaultMuted ?? false;
  const { volKey, muteKey } = resolveStorageKeys(options.storageKey, options.mutedStorageKey);

  const [volume, setVolumeSignal] = createSignal<number>(getSavedVolume(volKey, defaultVol));
  const [isMuted, setIsMutedSignal] = createSignal<boolean>(getSavedMuted(muteKey, defaultMuted));

  const effectiveVolume = createMemo(() => (isMuted() ? 0 : volume()));

  const setVolume = (val: number, autoUnmute = true) => {
    const clamped = Math.max(0, Math.min(1, Math.round(val * 100) / 100));
    setVolumeSignal(clamped);
    saveVolume(clamped, volKey);

    let nextMuted = isMuted();
    if (autoUnmute && nextMuted && clamped > 0) {
      nextMuted = false;
      setIsMutedSignal(false);
      saveMuted(false, muteKey);
    }

    dispatchVolumeSyncEvent({ key: volKey, volume: clamped, isMuted: nextMuted });
  };

  const setIsMuted = (muted: boolean) => {
    const bool = Boolean(muted);
    setIsMutedSignal(bool);
    saveMuted(bool, muteKey);
    dispatchVolumeSyncEvent({ key: muteKey, volume: volume(), isMuted: bool });
  };

  const toggleMute = () => {
    setIsMuted(!isMuted());
  };

  // 跨标签页及同进程多实例事件联动
  if (typeof window !== 'undefined' && options.syncAcrossTabs !== false) {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === volKey && e.newValue !== null) {
        const parsed = parseFloat(e.newValue);
        if (!isNaN(parsed)) {
          setVolumeSignal(Math.max(0, Math.min(1, Math.round(parsed * 100) / 100)));
        }
      }
      if (e.key === muteKey && e.newValue !== null) {
        setIsMutedSignal(e.newValue === 'true');
      }
    };

    const handleLocalSync = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (!detail) return;
      if (detail.key === volKey && typeof detail.volume === 'number') {
        setVolumeSignal(detail.volume);
      }
      if (typeof detail.isMuted === 'boolean' && (detail.key === muteKey || detail.key === volKey)) {
        setIsMutedSignal(detail.isMuted);
      }
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('xm-volume-sync', handleLocalSync);

    onCleanup(() => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('xm-volume-sync', handleLocalSync);
    });
  }

  return {
    volume,
    isMuted,
    effectiveVolume,
    setVolume,
    setIsMuted,
    toggleMute,
  };
}

/** 兼容 Solid 风格的别名 */
export const createStoredVolume = useStoredVolume;
