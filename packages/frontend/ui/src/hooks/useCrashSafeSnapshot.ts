import { createSignal, onCleanup, type Accessor } from 'solid-js';

export interface CrashSafeSnapshotPayload<T> {
  version: number;
  savedAt: number;
  activeId?: string;
  items: T[];
}

export interface CrashSafeSnapshotOptions<T> {
  /** 本地存储唯一标识键，建议包含产品命名空间，例如 '某内部产品-snapshots' */
  storageKey: string;
  /** 触发保存时的防抖时间（毫秒），默认为 500ms */
  debounceMs?: number;
  /** 是否启用自动落盘，支持布尔值或响应式 Getter，默认为 true */
  enabled?: boolean | (() => boolean);
  /** 快照版本号，发生不兼容结构演进时递增，默认为 1 */
  version?: number;
  /** 保存前的序列化整形拦截器（可用于过滤临时大对象或敏感数据） */
  transformBeforeSave?: (items: T[]) => any[];
}

export interface CrashSafeSnapshotStore<T> {
  /** 最后一次成功落盘的时间戳（毫秒）响应式信号 */
  lastSavedAt: Accessor<number | null>;
  /** 防抖触发持久化（适合键盘高频敲击编辑场景） */
  save: (items: T[], activeId?: string) => void;
  /** 强制同步持久化（适合页面卸载、关闭窗口前或手动保存时） */
  saveSync: (items: T[], activeId?: string) => void;
  /** 读取恢复快照数据，若无快照或版本不匹配则安全回退为 null */
  load: () => { items: T[]; activeId?: string; savedAt: number } | null;
  /** 彻底清空当前命名空间下的快照缓存 */
  clear: () => void;
  /** 取消当前排队等待的防抖保存计时器 */
  cancel: () => void;
}

/**
 * 跨端/离线通用的断电时光机防丢与草稿瞬时快照引擎 (Crash-Safe Snapshot Engine)
 * 适用于编辑器、文本写作、流程编排、规则配置等需要防止意外断电与崩溃丢失的场景。
 */
export function createCrashSafeSnapshotStore<T>(
  options: CrashSafeSnapshotOptions<T>
): CrashSafeSnapshotStore<T> {
  const {
    storageKey,
    debounceMs = 500,
    enabled = true,
    version = 1,
    transformBeforeSave,
  } = options;

  const [lastSavedAt, setLastSavedAt] = createSignal<number | null>(null);
  let debounceTimer: ReturnType<typeof setTimeout> | null = null;

  const isEnabled = () => {
    if (typeof enabled === 'function') {
      return enabled();
    }
    return enabled;
  };

  const cancel = () => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
  };

  const saveSync = (items: T[], activeId?: string) => {
    cancel();
    if (!isEnabled() || typeof window === 'undefined' || !window.localStorage) {
      return;
    }

    try {
      const payload: CrashSafeSnapshotPayload<any> = {
        version,
        savedAt: Date.now(),
        activeId,
        items: transformBeforeSave ? transformBeforeSave(items) : items,
      };
      localStorage.setItem(storageKey, JSON.stringify(payload));
      setLastSavedAt(payload.savedAt);
    } catch (err) {
      console.warn(`[createCrashSafeSnapshotStore] Failed to write storage for "${storageKey}":`, err);
    }
  };

  const save = (items: T[], activeId?: string) => {
    cancel();
    debounceTimer = setTimeout(() => {
      saveSync(items, activeId);
    }, debounceMs);
  };

  const load = (): { items: T[]; activeId?: string; savedAt: number } | null => {
    if (typeof window === 'undefined' || !window.localStorage) {
      return null;
    }

    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return null;

      const parsed: CrashSafeSnapshotPayload<T> = JSON.parse(raw);
      if (
        parsed &&
        parsed.version === version &&
        Array.isArray(parsed.items) &&
        parsed.items.length > 0
      ) {
        return {
          items: parsed.items,
          activeId: parsed.activeId || (parsed.items[0] as any)?.id,
          savedAt: parsed.savedAt || Date.now(),
        };
      }
    } catch (err) {
      console.warn(`[createCrashSafeSnapshotStore] Failed to parse snapshot from "${storageKey}":`, err);
    }

    return null;
  };

  const clear = () => {
    cancel();
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.removeItem(storageKey);
      } catch (err) {
        console.warn(`[createCrashSafeSnapshotStore] Failed to remove "${storageKey}":`, err);
      }
    }
    setLastSavedAt(null);
  };

  onCleanup(() => {
    cancel();
  });

  return {
    lastSavedAt,
    save,
    saveSync,
    load,
    clear,
    cancel,
  };
}
