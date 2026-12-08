import { createContext as solidCreateContext, useContext as solidUseContext } from 'solid-js';
/**
 * Solid 2.0 兼容层 createContext
 */
export function createContext<T>(defaultValue?: T): any {
  if (typeof document === 'undefined' || !document.createElement) {
    return { Provider: (props: any) => props.children };
  }
  try {
    const ctx = solidCreateContext(defaultValue);
    if (ctx && !(ctx as any).Provider) {
      try {
        Object.defineProperty(ctx, 'Provider', { get: () => ctx, configurable: true });
      } catch {}
    }
    return ctx;
  } catch {
    return { Provider: (props: any) => props.children };
  }
}

/**
 * Solid 2.0 兼容层 useContext
 */
export function useContext<T>(context: any): T | undefined {
  if (typeof document === 'undefined' || !document.createElement || !context) return undefined;
  try {
    return solidUseContext(context);
  } catch (err: any) {
    return undefined;
  }
}

function pickProxy<T extends object>(props: T, pick: (keyof T)[]) {
  const allowed = new Set<keyof T>(pick);
  return new Proxy({} as Partial<T>, {
    get(_, prop) {
      if (typeof prop !== 'string' && typeof prop !== 'symbol') return undefined;
      if (!allowed.has(prop as keyof T)) return undefined;
      return (props as Record<PropertyKey, unknown>)[prop];
    },
    has(_, prop) {
      return allowed.has(prop as keyof T) && prop in props;
    },
    ownKeys() {
      return pick.filter((k) => k in props) as (string | symbol)[];
    },
    getOwnPropertyDescriptor(_, prop) {
      if (!allowed.has(prop as keyof T) || !(prop in props)) return undefined;
      return {
        configurable: true,
        enumerable: true,
        get: () => (props as Record<PropertyKey, unknown>)[prop],
      };
    },
  });
}

function omitProxy<T extends object>(props: T, omit: (keyof T)[]) {
  const blocked = new Set<keyof T>(omit);
  return new Proxy({} as Partial<T>, {
    get(_, prop) {
      if (blocked.has(prop as keyof T)) return undefined;
      return (props as Record<PropertyKey, unknown>)[prop];
    },
    has(_, prop) {
      return prop in props && !blocked.has(prop as keyof T);
    },
    ownKeys() {
      return Reflect.ownKeys(props).filter((k) => !blocked.has(k as keyof T));
    },
    getOwnPropertyDescriptor(_, prop) {
      if (blocked.has(prop as keyof T)) return undefined;
      return Object.getOwnPropertyDescriptor(props, prop);
    },
  });
}

/** Solid 2.0 已移除官方 `splitProps`，兼容层自实现（保持响应式读 props） */
export function splitProps<T extends object>(props: T, ...keys: (keyof T & string)[][]) {
  const flat = keys.flat() as (keyof T)[];
  return [...keys.map((k) => pickProxy(props, k)), omitProxy(props, flat)];
}

/**
 * Solid 2.0 兼容层 mergeProps
 * 深度对齐 Solid 1.x 语义：当 override[key] 为 undefined 时，绝不冲掉 default[key] 的预设值，
 * 解决 Solid 2.0 原生 merge 将 undefined 视为有效值导致全生态组件默认属性丢失、样式坍塌的问题。
 */
export function mergeProps<T extends Record<string, any>>(...sources: any[]): any {
  return new Proxy({} as any, {
    get(_, prop) {
      for (let i = sources.length - 1; i >= 0; i--) {
        const s = sources[i];
        if (s && prop in s) {
          const val = s[prop];
          if (val !== undefined) return val;
        }
      }
      return undefined;
    },
    has(_, prop) {
      for (let i = sources.length - 1; i >= 0; i--) {
        const s = sources[i];
        if (s && prop in s && s[prop] !== undefined) return true;
      }
      return false;
    },
    ownKeys() {
      const keys = new Set<string | symbol>();
      for (const s of sources) {
        if (s && typeof s === 'object') {
          for (const k of Reflect.ownKeys(s)) {
            keys.add(k);
          }
        }
      }
      return Array.from(keys);
    },
    getOwnPropertyDescriptor(_, prop) {
      for (let i = sources.length - 1; i >= 0; i--) {
        const s = sources[i];
        if (s && prop in s && s[prop] !== undefined) {
          return {
            configurable: true,
            enumerable: true,
            value: s[prop],
            writable: false
          };
        }
      }
      return undefined;
    }
  });
}
