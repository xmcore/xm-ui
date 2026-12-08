import { createSignal, createEffect } from './signals';

/**
 * 结构化深度相等比较（仅覆盖 createResource source 可能返回的 JSON 安全值：
 * 原始类型、普通对象、数组）。
 * Solid 1.x 的 createResource 对 source 用「值相等」判断是否重取；
 * Solid 2.0 的 createEffect(source, fn) 改用 `===` 引用比较，
 * 若 source 每次返回新对象/数组字面量（如 `() => ({ page: page(), ... })`），
 * 会被误判为「已变化」而无限 refetch，导致接口风暴。
 */
function deepEqual(a: any, b: any): boolean {
  if (a === b) return true;
  if (a === null || b === null) return false;
  if (typeof a !== typeof b) return false;
  if (typeof a !== 'object') return false;
  const aIsArr = Array.isArray(a);
  const bIsArr = Array.isArray(b);
  if (aIsArr !== bIsArr) return false;
  if (aIsArr) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) {
      if (!deepEqual(a[i], b[i])) return false;
    }
    return true;
  }
  const ka = Object.keys(a);
  const kb = Object.keys(b);
  if (ka.length !== kb.length) return false;
  for (const k of ka) {
    if (!Object.prototype.hasOwnProperty.call(b, k)) return false;
    if (!deepEqual(a[k], b[k])) return false;
  }
  return true;
}

/**
 * Solid 2.0 兼容层 createResource
 * 深度对齐 Solid 1.x 规范：
 * 1. 支持 options.initialValue，确保首屏同步拥有初始值，消除首帧 undefined 报错；
 * 2. 当 source 显式存在且求值为 false/null/undefined 时拦截 fetcher 执行；
 * 3. 基于深度比对 memoSource 抑制无意义重复网络请求；
 * 4. 挂载 mutate, refetch, loading, error, latest 等全部标准衍生属性。
 */
export function createResource<T = any, S = any>(
  source: any,
  fetcherOrOptions?: any,
  maybeOptions?: any
) {
  let fn: any;
  let getSource: any;
  let options: any;
  let hasSource = false;

  if (typeof fetcherOrOptions === 'function') {
    // createResource(source, fetcher, options?)
    hasSource = true;
    getSource = typeof source === 'function' ? source : () => source;
    fn = fetcherOrOptions;
    options = maybeOptions || {};
  } else {
    // createResource(fetcher, options?)
    hasSource = false;
    getSource = () => true;
    fn = typeof source === 'function' ? source : () => source;
    options = fetcherOrOptions || {};
  }

  const initialVal = options.initialValue !== undefined ? options.initialValue : undefined;
  const [data, setData] = createSignal<any>(initialVal);
  const [loading, setLoading] = createSignal(initialVal === undefined);
  const [error, setError] = createSignal<any>(null);

  const refetch = (cachedSrcVal?: any) => {
    const srcVal = cachedSrcVal !== undefined ? cachedSrcVal : (typeof getSource === 'function' ? getSource() : undefined);

    // 如果显式提供了 source，当 source 为 falsy (false, null, undefined) 时，不发起请求
    if (hasSource && (srcVal === false || srcVal === null || srcVal === undefined)) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = hasSource ? fn(srcVal) : fn();
      if (res && typeof res.then === 'function') {
        res.then((val: any) => {
          setData(() => val);
          setLoading(false);
        }).catch((err: any) => {
          setError(err);
          setLoading(false);
        });
      } else {
        setData(() => res);
        setLoading(false);
      }
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  };

  // ⚠️ Solid 2.0 的 createEffect(source, fn) 用 `===` 比较 source 返回值，
  //    若 source 返回新对象/数组引用（即使值相同）会导致每次依赖变化都 refetch。
  //    这里先做深度相等去重，仅在值真正变化时才产生新引用，对齐 Solid 1.x createResource 语义。
  let prevSrc: any;
  let hasPrevSrc = false;
  let stableSrc: any;

  const memoSource = () => {
    const srcVal = getSource();
    if (!hasPrevSrc || !deepEqual(prevSrc, srcVal)) {
      hasPrevSrc = true;
      prevSrc = srcVal;
      stableSrc = srcVal;
    }
    return stableSrc;
  };

  createEffect(memoSource, (srcVal: any) => {
    refetch(srcVal);
  });

  const accessor = () => data();
  Object.defineProperties(accessor, {
    loading: { get: () => loading(), enumerable: true, configurable: true },
    error: { get: () => error(), enumerable: true, configurable: true },
    latest: { get: () => data(), enumerable: true, configurable: true },
  });
  Object.assign(accessor, { mutate: setData, refetch });
  return [accessor, { mutate: setData, refetch }] as any;
}
