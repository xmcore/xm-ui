import { createSignal as solidCreateSignal, createEffect as solidCreateEffect, onSettled as solidOnSettled, onCleanup as solidOnCleanup, untrack, getOwner, runWithOwner, createTrackedEffect as solidCreateTrackedEffect } from 'solid-js';
import '../solidEventSanitizer'
import '../solidEventBridge'

const CONFIG_CHILDREN_FORBIDDEN = 1 << 4; // 16

/**
 * Solid 2.0 createTrackedEffect 兼容层：强制 cleanup 只能是 function | undefined，
 * 杜绝业务回调误返回 Promise / RAF id / setter 结果导致整页 Errored 白屏。
 */
export function createTrackedEffect(fn: () => unknown, options?: any) {
  if (typeof solidCreateTrackedEffect !== 'function') return;
  const owner: any = getOwner();
  if (owner && (owner._config & CONFIG_CHILDREN_FORBIDDEN)) {
    // 严禁逃逸挂到祖先 Owner：effect 重跑/路由离开后祖先上的节点不会随禁区清理 → GRAPH_GROWTH
    console.warn('[solidCompat] createTrackedEffect 在禁区被调用，已跳过以防图增长泄漏');
    return;
  }
  if (!owner) {
    // 无 Owner 时绝不可 createRoot 后丢弃 disposer——每次调用都会永久堆叠 orphan root，触发 GRAPH_GROWTH
    console.warn('[solidCompat] createTrackedEffect 在无 Owner 作用域被调用，已跳过以防图增长泄漏');
    return;
  }
  return solidCreateTrackedEffect(() => {
    try {
      const res = fn();
      return typeof res === 'function' ? res : undefined;
    } catch (err: any) {
      if (err?.message?.includes('REACTIVE_WRITE_IN_OWNED_SCOPE')) return undefined;
      if (err?.message?.includes('PRIMITIVE_IN_FORBIDDEN_SCOPE')) return undefined;
      throw err;
    }
  }, options);
}

/**
 * 获取当前安全可创建子 Owner / 响应式原语的 Owner
 * 如果当前 Owner 处于禁带子节点作用域（createTrackedEffect 或 owner-backed onSettled），
 * 则沿着父链向上追溯至合法的祖先 Owner；若全链均受限，则返回 null（作为脱钩独立 Root）
 */
export function getSafeOwner(): any {
  let cur: any = getOwner();
  while (cur) {
    if (!(cur._config & CONFIG_CHILDREN_FORBIDDEN)) {
      return cur;
    }
    cur = cur._parent;
  }
  return null;
}

/**
 * Solid 2.0 兼容层 createSignal
 */
export function createSignal<T>(initialValue?: T, options?: any): [() => T, (v: any) => void] {
  if (typeof document === 'undefined' || !document.createElement) {
    let val = initialValue as T;
    return [() => val, (v: any) => { val = typeof v === 'function' ? v(val) : v; }];
  }
  const owner: any = getOwner();
  if (owner && (owner._config & CONFIG_CHILDREN_FORBIDDEN)) {
    // 禁区禁止逃逸建图：退化为局部可变单元，避免挂到祖先后跨导航残留
    let val = initialValue as T;
    return [() => val, (v: any) => { val = typeof v === 'function' ? v(val) : v; }];
  }
  try {
    return solidCreateSignal(initialValue as any, options) as any;
  } catch {
    let val = initialValue as T;
    return [() => val, (v: any) => { val = typeof v === 'function' ? v(val) : v; }];
  }
}

let currentSettledCleanups: Array<() => void> | null = null;

function executeWithSettledCleanups(fn: () => any): (() => void) | undefined {
  const prevCleanups = currentSettledCleanups;
  const cleanups: Array<() => void> = [];
  currentSettledCleanups = cleanups;
  let res: any;
  try {
    res = fn();
  } catch (err: any) {
    if (!err?.message?.includes('CLEANUP_IN_FORBIDDEN_SCOPE') && !err?.message?.includes('PRIMITIVE_IN_FORBIDDEN_SCOPE')) {
      console.error('[onSettled Callback Error]', err);
    }
  } finally {
    currentSettledCleanups = prevCleanups;
  }

  const hasResCleanup = typeof res === 'function';
  const hasCollectedCleanups = cleanups.length > 0;

  if (hasResCleanup || hasCollectedCleanups) {
    return () => {
      if (hasResCleanup) {
        try { res(); } catch (e) { console.error('[Cleanup Error]', e); }
      }
      for (let i = cleanups.length - 1; i >= 0; i--) {
        try { cleanups[i](); } catch (e) { console.error('[Cleanup Error]', e); }
      }
    };
  }
  return undefined;
}

/**
 * Solid 2.0 兼容层 onCleanup（自动 Owner 保护与 Settled 作用域收集）
 */
export function onCleanup(fn: () => void): void {
  if (currentSettledCleanups) {
    currentSettledCleanups.push(fn);
    return;
  }
  if (typeof solidOnCleanup === 'function') {
    if (!getOwner()) {
      return; // 没有 Reactive Owner 时安全跳过，防止控制台刷屏报 [NO_OWNER_CLEANUP]
    }
    try {
      solidOnCleanup(fn);
    } catch {}
  }
}

/**
 * Solid 2.0 兼容层 onSettled
 */
export function onSettled(fn: () => any): void {
  if (typeof solidOnSettled === 'function') {
    const owner: any = getOwner();
    if (owner && (owner._config & CONFIG_CHILDREN_FORBIDDEN)) {
      // 严禁把 onSettled 挂到祖先：禁区 effect 每次重跑都会在祖先上叠加 settled → GRAPH_GROWTH
      // 降级为微任务一次性执行（禁区内不应再开长期监听；业务须把 onSettled 放在组件顶层）
      const run = () => {
        try { fn(); } catch { /* ignore */ }
      };
      if (typeof queueMicrotask === 'function') queueMicrotask(run);
      else Promise.resolve().then(run);
      return;
    }
    if (!owner) {
      // 🛡️ 无 Owner 作用域（如模块全局单例 helper）下执行 onSettled，
      // 绝不可返回 cleanup 闭包，否则 Solid 2.0 会抛出 [SETTLED_CLEANUP_UNOWNED] 致命错误
      return solidOnSettled(() => { fn(); });
    }
    return solidOnSettled(() => executeWithSettledCleanups(fn));
  }
}

/**
 * Solid 2.0 兼容层 batch
 */
export function batch<T>(fn: () => T): T {
  return fn();
}

/**
 * Solid 2.0 兼容层 createEffect
 * - 双参数 (compute, apply)：走 Solid 2.0 原生两阶段 effect
 * - on(deps, fn)：走 Solid 2.0 原生依赖收集与 apply
 * - 单参数 (fn)：走 Solid 2.0 原生 createTrackedEffect，具备同作用域追踪、副作用与清理支持，杜绝 REACTIVE_WRITE_IN_OWNED_SCOPE
 */
export function createEffect(computeOrOn: any, apply?: any, options?: any) {
  if (typeof window === 'undefined') return;
  const owner: any = getOwner();
  if (owner && (owner._config & CONFIG_CHILDREN_FORBIDDEN)) {
    // 严禁逃逸挂到祖先 Owner（同 createTrackedEffect）
    console.warn('[solidCompat] createEffect 在禁区被调用，已跳过以防图增长泄漏');
    return;
  }
  if (!owner) {
    // 同 createTrackedEffect：禁止无 disposer 的 orphan createRoot
    console.warn('[solidCompat] createEffect 在无 Owner 作用域被调用，已跳过以防图增长泄漏');
    return;
  }
  const baseOpts = { ownedWrite: true };

  // 1. on(deps, fn) 形式
  if (Array.isArray(computeOrOn)) {
    const [dep, fn] = computeOrOn;
    const opts = { ...baseOpts, ...(typeof apply === 'object' ? apply : options || {}) };
    const sourceFn = () => {
      return Array.isArray(dep)
        ? dep.map(d => (typeof d === 'function' ? d() : d))
        : (typeof dep === 'function' ? dep() : dep);
    };
    const effectFn = (val: any, prev: any) => {
      try {
        const res = typeof fn === 'function' ? untrack(() => fn(val, prev)) : undefined;
        return typeof res === 'function' ? res : undefined;
      } catch (err: any) {
        if (err?.message?.includes('REACTIVE_WRITE_IN_OWNED_SCOPE')) return undefined;
        throw err;
      }
    };
    return solidCreateEffect(sourceFn, effectFn, opts);
  }

  // 2. Solid 2.0 原生两阶段：createEffect(compute, apply, options)
  if (typeof apply === 'function') {
    const opts = { ...baseOpts, ...(options || {}) };
    const sourceFn = typeof computeOrOn === 'function' ? computeOrOn : () => computeOrOn;
    const effectFn = (val: any, prev: any) => {
      try {
        const res = untrack(() => apply(val, prev));
        return typeof res === 'function' ? res : undefined;
      } catch (err: any) {
        if (err?.message?.includes('REACTIVE_WRITE_IN_OWNED_SCOPE')) return undefined;
        throw err;
      }
    };
    return solidCreateEffect(sourceFn, effectFn, opts);
  }

  // 3. Solid 1.x 单函数风格：createEffect(fn, options) —— Wave1 起仅作过渡兜底
  // 新代码请直接：两段式 createEffect(compute, apply)，或显式 createTrackedEffect(fn)
  if (typeof computeOrOn === 'function') {
    const opts = { ...baseOpts, ...(typeof apply === 'object' ? apply : options || {}) };
    if (typeof window !== 'undefined' && !(globalThis as any).__XM_SOLID_SINGLE_EFFECT_WARNED__) {
      (globalThis as any).__XM_SOLID_SINGLE_EFFECT_WARNED__ = true;
      console.warn(
        '[solidCompat] 单参 createEffect 已废弃。请改用 createEffect(compute, apply) 或 createTrackedEffect(fn)。见 docs/standards/solidjs-2-wave0-gate.md Wave1',
      );
    }
    if (typeof solidCreateTrackedEffect === 'function') {
      return createTrackedEffect(() => computeOrOn(), opts);
    }
    // 兜底降级
    return solidCreateEffect(() => computeOrOn(), (val: any) => (typeof val === 'function' ? val : undefined), opts);
  }

  const opts = { ...baseOpts, ...(options || {}) };
  const sourceFn = typeof computeOrOn === 'function' ? computeOrOn : () => computeOrOn;
  return solidCreateEffect(sourceFn, (val: any) => (typeof val === 'function' ? val : undefined), opts);
}

/**
 * Solid 2.0 兼容层 on
 */
export function on(deps: any, fn: any) {
  const compute = typeof deps === 'function'
    ? deps
    : () => (Array.isArray(deps) ? deps.map(d => (typeof d === 'function' ? d() : d)) : deps);
  return [compute, fn];
}

/**
 * Solid 2.0 兼容层 onMount
 * 对齐官方 MIGRATION.md 规范，直接映射至 onSettled，绑定组件 Owner 生命周期并保留清理函数，彻底消除微任务脱节与内存泄漏
 */
export function onMount(fn: () => void | (() => void) | Promise<void>): void {
  if (typeof solidOnSettled === 'function') {
    solidOnSettled(() => executeWithSettledCleanups(() => untrack(fn as any)));
  }
}

/**
 * 针对长列表单选/高扇出场景的 createSelector 适配器 (SolidJS 2.0 专用)
 * 将 O(N) 遍历比较优化为仅在选中态反转时局部触发，消除长列表 HUGE_FAN_OUT 警告
 */
export function createSelector<T, U = T>(
  source: () => T,
  fn: (a: U, b: T) => boolean = (a, b) => (a as any) === b
): (key: U) => boolean {
  const subs = new Map<U, [() => boolean, (v: boolean) => void]>();
  let prev: T = untrack(source);

  createEffect(
    () => source(),
    (next) => {
      if (prev !== next) {
        for (const [key, [, setVal]] of subs.entries()) {
          const wasSelected = fn(key, prev);
          const isSelected = fn(key, next);
          if (wasSelected !== isSelected) {
            setVal(isSelected);
          }
        }
        prev = next;
      }
    }
  );

  return (key: U) => {
    let entry = subs.get(key);
    if (!entry) {
      const [get, set] = createSignal(fn(key, prev));
      entry = [get, set];
      subs.set(key, entry);
      onCleanup(() => {
        subs.delete(key);
      });
    }
    return entry[0]();
  };
}
