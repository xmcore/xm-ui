import { createSignal } from './signals';
import { children as solidChildren, Loading, createComponent, lazy as solidLazy, createErrorBoundary, Errored as solidErrored, For as solidFor } from 'solid-js';
import { type JSX, Portal, Dynamic } from '@solidjs/web';
export const Suspense = Loading;
export const children = solidChildren;

/**
 * Solid 2.0 兼容层 Index
 * 对齐官方 MIGRATION.md 规范：Index 已废除，映射至 <For keyed={false}>
 */
export function Index<T, U extends JSX.Element>(props: {
  each?: readonly T[] | undefined | null | false;
  fallback?: JSX.Element;
  children: ((item: () => T, index: number) => U) | JSX.Element;
}): JSX.Element {
  const renderFn = typeof props.children === 'function'
    ? props.children
    : () => props.children;

  return (solidFor as any)({
    keyed: false,
    get each() {
      const e = typeof props.each === 'function' ? (props.each as any)() : props.each;
      return Array.isArray(e) ? e : [];
    },
    get fallback() {
      return props.fallback;
    },
    children: (item: any, index: any) => renderFn(dualForItem(item), index),
  });
}

/**
 * Wave4：keyed={false}|fn 时官方传入 Accessor；双模态 Proxy 同时支持 item() 与 item.foo，
 * 便于存量默认 For 安全迁移，且不破坏已按 Accessor 书写的列表。
 */
function dualForItem<T>(item: T | (() => T)): any {
  if (typeof item !== 'function') return item;
  const acc = item as () => T;
  return new Proxy(acc as object, {
    apply(_t, _thisArg, _args) {
      return acc();
    },
    get(_t, prop) {
      // 仅保留函数调用相关元属性；name/length 必须透传数据字段（用户名、数组长度等）
      if (prop === 'call' || prop === 'apply' || prop === 'bind' || prop === 'prototype') {
        return (acc as any)[prop];
      }
      const v = acc();
      if (v == null) return undefined;
      const out = (v as any)[prop as any];
      return typeof out === 'function' ? out.bind(v) : out;
    },
    has(_t, prop) {
      const v = acc();
      return v != null && (typeof v === 'object' || typeof v === 'function') && prop in (v as object);
    },
    ownKeys() {
      const v = acc();
      return v != null && typeof v === 'object' ? Reflect.ownKeys(v as object) : [];
    },
    getOwnPropertyDescriptor(_t, prop) {
      const v = acc();
      if (v == null || typeof v !== 'object') return undefined;
      const d = Reflect.getOwnPropertyDescriptor(v as object, prop);
      return d ? { ...d, configurable: true } : undefined;
    },
  });
}

/**
 * Solid 2.0 兼容层 For
 * 生态标准（frontend.md）：列表默认 keyed={false}，杜绝 [UNSTABLE_LIST_IDENTITY]。
 * - keyed={false}（默认）：按索引复用，(item dual-Accessor, index: number)
 * - keyed={true}：按对象引用，(item: T, index: () => number)
 * - keyed={(item) => key}：自定义键，(item dual-Accessor, index: () => number)
 */
export function For<T, U extends JSX.Element>(props: {
  each?: readonly T[] | undefined | null | false;
  fallback?: JSX.Element;
  keyed?: false;
  children: ((item: any, index: number) => U) | JSX.Element;
}): JSX.Element;
export function For<T, U extends JSX.Element>(props: {
  each?: readonly T[] | undefined | null | false;
  fallback?: JSX.Element;
  keyed: true;
  children: ((item: T, index: () => number) => U) | JSX.Element;
}): JSX.Element;
export function For<T, U extends JSX.Element>(props: {
  each?: readonly T[] | undefined | null | false;
  fallback?: JSX.Element;
  keyed: (item: T) => any;
  children: ((item: any, index: () => number) => U) | JSX.Element;
}): JSX.Element;
export function For<T, U extends JSX.Element>(props: {
  each?: readonly T[] | undefined | null | false;
  fallback?: JSX.Element;
  keyed?: boolean | ((item: T) => any);
  children: any;
}): JSX.Element {
  const renderFn = typeof props.children === 'function'
    ? props.children
    : () => props.children;

  return (solidFor as any)({
    get keyed() {
      const k = (props as any).keyed;
      // Wave4：未显式声明时默认 false，对齐「列表一律 keyed={false}」
      return k === undefined ? false : k;
    },
    get each() {
      const e = typeof props.each === 'function' ? (props.each as any)() : props.each;
      return Array.isArray(e) ? e : [];
    },
    get fallback() {
      return props.fallback;
    },
    children: (item: any, index: any) => {
      const k = (props as any).keyed;
      const mode = k === undefined ? false : k;
      const wrappedItem = mode === false || typeof mode === 'function'
        ? dualForItem(item)
        : item;
      return renderFn(wrappedItem, index);
    },
  });
}

export { Portal, Dynamic };

/**
 * Solid 2.0 兼容层 ErrorBoundary
 */
export function ErrorBoundary(props: { fallback: any; children?: any }) {
  if (typeof solidErrored === 'function') {
    try {
      return solidErrored(props);
    } catch {}
  }
  const [err, setErr] = createSignal<any>(null);
  const reset = () => setErr(null);
  if (typeof createErrorBoundary === 'function') {
    try {
      createErrorBoundary((e: any) => setErr(e));
    } catch {}
  }
  return () => {
    const currentErr = err();
    if (currentErr) {
      return typeof props.fallback === 'function' ? props.fallback(currentErr, reset) : props.fallback;
    }
    return props.children;
  };
}

/**
 * Solid 2.0 兼容层 lazy (支持自动指数退避重试与网络瞬断优雅降级，防止 Failed to fetch 停机)
 * 🛡️ [Solid 2.0 异步边界自动防护]
 * 任何使用 lazy() 包装的组件，自动在其最外层提供 Loading(fallback={null}) 边界保底，
 * 彻底杜绝开发者在业务代码漏写 <Suspense> 时触发的 ASYNC_OUTSIDE_LOADING_BOUNDARY 与根挂载扣留白屏。
 */
export function lazy<T>(fn: () => Promise<{ default: T }>): any {
  if (typeof window === 'undefined') {
    return (_props: any) => null;
  }
  const safeLoader = async (retries = 3, delay = 300): Promise<{ default: T }> => {
    try {
      return await fn();
    } catch (err: any) {
      if (retries > 0) {
        await new Promise(resolve => setTimeout(resolve, delay));
        return safeLoader(retries - 1, delay * 1.5);
      }
      console.warn('[solidCompat.lazy] 模块动态加载失败降级:', err);
      return { default: (() => null) as unknown as T };
    }
  };

  let LazyComp: any;
  try {
    LazyComp = solidLazy(() => safeLoader());
  } catch {
    return (_props: any) => null;
  }

  const Wrapped: any = (props: any) => {
    return createComponent(Loading, {
      fallback: null,
      get children() {
        return createComponent(LazyComp, props);
      }
    });
  };
  Wrapped.preload = LazyComp.preload;
  return Wrapped;
}
