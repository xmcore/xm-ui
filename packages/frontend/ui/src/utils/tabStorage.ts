/**
 * Tab 选项卡本地缓存持久化辅助工具库
 * 用于 PageHeader, Tabs, SegmentTabs 等全局通用组件的无侵入自动记忆
 */

/**
 * 获取当前单页应用的基准路由路径（剥离查询参数与 Hash 杂质，适配 HashRouter / HistoryRouter）
 */
export function getTabRoutePath(): string {
  if (typeof window === 'undefined') return '';
  try {
    const hash = window.location.hash || '';
    if (hash) {
      const rawHash = hash.replace(/^#\/?/, '/');
      return rawHash.split('?')[0].split('#')[0] || '/';
    }
    const pathname = window.location.pathname || '';
    return pathname.split('?')[0].split('#')[0] || '/';
  } catch {
    return '';
  }
}

/**
 * 自动生成当前组件当前路由下的唯一存储 Key
 * @param prefix 组件类型前缀，如 'ph' (PageHeader), 'tabs' (Tabs), 'segment' (SegmentTabs)
 * @param itemKeys 选项卡的所有 Key 签名列表
 */
export function getTabAutoStorageKey(prefix: string, itemKeys: string[]): string {
  if (!itemKeys || itemKeys.length === 0) return '';
  const route = getTabRoutePath();
  const sig = itemKeys.join('_');
  return `xm_tab_${prefix}:${route}:${sig}`;
}

/**
 * 安全从 localStorage 读取缓存的有效 Tab
 */
export function getStoredTab(storageKey: string, validKeys: string[]): string | null {
  if (!storageKey || typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved && validKeys.includes(saved)) {
      return saved;
    }
  } catch {}
  return null;
}

/**
 * 安全保存选中的 Tab 至 localStorage
 */
export function setStoredTab(storageKey: string, tabKey: string): void {
  if (!storageKey || !tabKey || typeof window === 'undefined' || !window.localStorage) return;
  try {
    localStorage.setItem(storageKey, tabKey);
  } catch {}
}
