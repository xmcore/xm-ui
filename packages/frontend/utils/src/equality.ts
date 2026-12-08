/**
 * 星码行空通用响应式门禁比对工具（SolidJS 2.0 规范）
 *
 * 用于 createMemo、createSignal 等避免引用不相等引发 UNSTABLE_MEMO_OUTPUT 与 HOT_SCOPE_TIME 告警
 */

/**
 * 浅层对比两个数组元素是否相同，用于 Solid 2.0 createMemo 的 equals 门禁
 */
export function arrayEqual<T>(
  a: readonly T[] | undefined | null,
  b: readonly T[] | undefined | null,
  itemEqual?: (x: T, y: T) => boolean
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  if (a.length !== b.length) return false;
  if (itemEqual) {
    for (let i = 0; i < a.length; i++) {
      if (!itemEqual(a[i], b[i])) return false;
    }
    return true;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}

/**
 * 浅层对比两个对象字段是否相同，用于 Solid 2.0 createMemo 的 equals 门禁
 */
export function shallowEqual<T extends Record<string, any>>(
  a: T | undefined | null,
  b: T | undefined | null
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (let i = 0; i < keysA.length; i++) {
    const key = keysA[i];
    if (a[key] !== b[key]) return false;
  }
  return true;
}
