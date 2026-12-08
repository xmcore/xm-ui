/**
 * 纯数组顺序重排工具（0-based 索引）
 */
export function reorderArray<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
    return list;
  }
  const result = [...list];
  const [removed] = result.splice(fromIndex, 1);
  result.splice(toIndex, 0, removed);
  return result;
}

/**
 * 从 localStorage 读取持久化排序 ID 列表
 */
export function loadPersistedOrder(key?: string): string[] | null {
  if (!key || typeof window === 'undefined' || !window.localStorage) {
    return null;
  }
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/**
 * 保存排序 ID 列表至 localStorage
 */
export function savePersistedOrder(key: string | undefined, ids: string[]): void {
  if (!key || typeof window === 'undefined' || !window.localStorage) {
    return;
  }
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // 忽略存储超额异常
  }
}
