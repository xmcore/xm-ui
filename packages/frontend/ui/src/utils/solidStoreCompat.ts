import { createStore as solidCreateStore, storePath } from '@solidjs/signals';

/**
 * Solid 2.0 原生 Store 适配器
 * 基于 Solid 2.0 官方 @solidjs/signals 的 storePath 机制，兼顾 1.x 路径 Setter 与 2.0 纯函数更新，
 * 彻底杜绝深层 Proxy 手动遍历开销，由底层引擎执行高效率细粒度更新。
 */
export function createStore<T extends object>(initial: T): [T, (...args: any[]) => void] {
  if (typeof document === 'undefined' || !document.createElement) {
    return [initial || ({} as T), () => {}];
  }

  const [store, nativeSetStore] = solidCreateStore<T>(initial || ({} as T));

  const setStore = (...args: any[]) => {
    if (args.length === 0) return;

    // 1. setStore(fn) 纯函数更新 / Draft 回调
    if (args.length === 1 && typeof args[0] === 'function') {
      return (nativeSetStore as any)(args[0]);
    }
    if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null && typeof args[0].draftFn === 'function') {
      return (nativeSetStore as any)(args[0].draftFn);
    }

    // 2. setStore(newArray) 根数组全量替换与缩容（如 filter 删除元素、重新排序）
    if (args.length === 1 && Array.isArray(args[0])) {
      const arr = args[0];
      return (nativeSetStore as any)(() => arr);
    }

    // 3. 官方原生 storePath 处理（Solid 2.0 返回更新函数；Qore 透传首参时直接走原生多参数 setStore）
    try {
      const pathUpdater = storePath(...args);
      if (typeof pathUpdater === 'function') {
        return (nativeSetStore as any)(pathUpdater);
      }
      return (nativeSetStore as any)(...args);
    } catch {
      // 容错兜底：若 storePath 处理异常，采用安全草稿回退
      if (args.length === 1 && typeof args[0] === 'object' && args[0] !== null) {
        const patch = args[0];
        return (nativeSetStore as any)((draft: any) => {
          if (!draft || typeof draft !== 'object') return;
          for (const k in patch) {
            draft[k] = patch[k];
          }
        });
      }
    }
  };

  return [store, setStore];
}

export function produce<T>(fn: (draft: T) => void) {
  return fn;
}
