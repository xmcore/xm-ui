/**
 * 全生态通用侧边栏持久化记忆与自动恢复管理
 * 
 * 核心规范（遵循组件库通用内聚与开闭原则，彻底杜绝任何业务路径硬编码）：
 * 1. 纯数据驱动：完全基于当前侧边栏传入的有效菜单列表（items / navItems）动态推导；
 * 2. 零业务耦合：不维护任何业务路由黑白名单，无视生态扩展 1,000 或 10,000 个路由，算法全自动自适应；
 * 3. 命名空间隔离：基于产品标识与菜单项公共基准路径（Common Base Path）自动隔离各产品与布局的缓存；
 * 4. 严谨自愈恢复：仅在当前处于系统绝对根路径 '/'、菜单公共基准父路径、或默认首屏落地项时，才恢复打开上次离开前最后选中的深层菜单。
 */

export interface SidebarSavedState {
  path?: string;
  key?: string;
  name?: string;
  timestamp: number;
}

/**
 * 计算一组路径的最长公共基准前缀（Common Base Path）
 * 例如: ['/console/apps', '/console/users'] -> '/console'
 *      ['/platform/tenants', '/platform/users'] -> '/platform'
 *      ['/dashboard', '/instances', '/chat'] -> '/'
 */
export function computeCommonBasePath(paths: string[]): string {
  if (!paths || paths.length === 0) return '/';
  const cleanPaths = paths
    .map((p) => (typeof p === 'string' ? p.trim().toLowerCase().replace(/\/$/, '') : ''))
    .filter(Boolean);
  if (cleanPaths.length === 0) return '/';

  const segmentsList = cleanPaths.map((p) => p.split('/').filter(Boolean));
  const first = segmentsList[0];
  if (!first || first.length === 0) return '/';

  const commonSegments: string[] = [];
  for (let i = 0; i < first.length; i++) {
    const seg = first[i];
    const isCommon = segmentsList.every((segs) => segs[i] === seg);
    if (isCommon) {
      commonSegments.push(seg);
    } else {
      break;
    }
  }

  return commonSegments.length > 0 ? '/' + commonSegments.join('/') : '/';
}

/**
 * 纯数据驱动解析侧边栏持久化命名空间 Scope
 */
export function getSidebarStorageScope(customKey?: string, availablePaths: string[] = []): string {
  if (customKey && customKey.trim()) return customKey.trim();
  if (typeof window === 'undefined') return 'default';

  try {
    const metaProduct = document.querySelector('meta[name="product-key"]')?.getAttribute('content');
    const globalProduct = (window as any).__XM_PRODUCT_KEY__;
    const product = globalProduct || metaProduct;

    // 从当前菜单项列表的公共基准路径动态提取作用域段（如 /console -> 'console', /platform -> 'platform'）
    const commonBase = availablePaths.length > 0 ? computeCommonBasePath(availablePaths) : '';
    const domainSegment = commonBase.replace(/^\/+/, '').split('/')[0] || '';

    if (product) {
      return domainSegment ? `${product}_${domainSegment}` : product;
    }
    if (domainSegment) {
      return domainSegment;
    }

    // 降级兜底当前一级 pathname
    const cleanFirst = (window.location.pathname || '').replace(/^\/+/, '').split('/')[0] || '';
    return cleanFirst || 'default';
  } catch {
    return 'default';
  }
}

/**
 * 持久化保存当前选中的菜单项（含 QuotaExceededError 自动腾挪与降级保护）
 */
const DISPOSABLE_CACHE_PREFIXES = [
  'xm_moments_timeline_cache_',
  'xm_chat_cache_',
  'xm_bot4_task_history',
  'xm_bot4_wps_jobs_',
  'xm_drip_vault_cache',
  'xm_scheduler_dashboard_cache',
];

const PROTECTED_KEY_PREFIXES = [
  'xm_access_token',
  'xm_refresh_token',
  'xm_sidebar_',
  'xm_user',
  'xm_sub_',
  'xm_device',
  'xm_auth',
];

let sidebarQuotaDegradedWarned = false;

function isQuotaExceededError(err: unknown): boolean {
  const e = err as { name?: string; code?: number } | null | undefined;
  return e?.name === 'QuotaExceededError' || e?.code === 22 || e?.code === 1014;
}

function isDisposableCacheKey(key: string, excludeKey: string): boolean {
  if (!key || key === excludeKey) return false;
  if (PROTECTED_KEY_PREFIXES.some((prefix) => key.startsWith(prefix))) return false;
  if (DISPOSABLE_CACHE_PREFIXES.some((prefix) => key.startsWith(prefix))) return true;
  if (key.endsWith('_cache') || key.includes('_cache_')) {
    try {
      return (localStorage.getItem(key)?.length ?? 0) > 4096;
    } catch {
      return false;
    }
  }
  return false;
}

function trySaveAfterEviction(storageKey: string, serialized: string): boolean {
  try {
    const candidates: Array<{ key: string; size: number }> = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !isDisposableCacheKey(k, storageKey)) continue;
      const size = localStorage.getItem(k)?.length ?? 0;
      candidates.push({ key: k, size });
    }
    candidates.sort((a, b) => b.size - a.size);

    for (const item of candidates) {
      localStorage.removeItem(item.key);
      try {
        localStorage.setItem(storageKey, serialized);
        return true;
      } catch (retryErr) {
        if (!isQuotaExceededError(retryErr)) return false;
      }
    }
  } catch {
    return false;
  }
  return false;
}

export function saveSidebarActiveState(
  state: { path?: string; key?: string; name?: string },
  customScope?: string,
  availablePaths: string[] = []
) {
  if (typeof localStorage === 'undefined') return;
  const scope = getSidebarStorageScope(customScope, availablePaths);
  const storageKey = `xm_sidebar_last_active_${scope}`;
  const payload: SidebarSavedState = {
    path: typeof state.path === 'string' ? state.path.slice(0, 256) : undefined,
    key: typeof state.key === 'string' ? state.key.slice(0, 128) : undefined,
    name: typeof state.name === 'string' ? state.name.slice(0, 128) : undefined,
    timestamp: Date.now(),
  };
  const serialized = JSON.stringify(payload);

  try {
    localStorage.setItem(storageKey, serialized);
  } catch (err) {
    if (isQuotaExceededError(err)) {
      if (trySaveAfterEviction(storageKey, serialized)) return;
      if (!sidebarQuotaDegradedWarned) {
        sidebarQuotaDegradedWarned = true;
        console.debug('[SidebarStorage] localStorage quota full, skip persisting active menu state.');
      }
      return;
    }
    console.warn('[SidebarStorage] Failed to save active menu state:', err);
  }
}

/**
 * 读取上次持久化保存的菜单项
 */
export function getSidebarSavedState(
  customScope?: string,
  availablePaths: string[] = []
): SidebarSavedState | null {
  if (typeof localStorage === 'undefined') return null;
  const scope = getSidebarStorageScope(customScope, availablePaths);
  const storageKey = `xm_sidebar_last_active_${scope}`;
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * 纯数据驱动判断当前路径是否处于当前菜单栏的“初始根入口 / 默认首屏落地点”
 * 
 * 绝不硬编码任何具体业务页面路径，完全依据当前菜单列表自身特征判定：
 * 1. 处于绝对根路径 '/' 或空路径 ''；
 * 2. 处于当前菜单列表计算得出的公共父级基准路径（例如在全部菜单为 /platform/* 时，用户正处于 /platform 尚未深入具体功能）；
 * 3. 处于当前菜单列表的第 1 个默认首项（即应用启动后默认落入的首页或基础大盘）；
 * 
 * 若满足上述任一条件，证明用户是从应用起点进入，应当自愈恢复打开上次离开前停驻的业务菜单；
 * 若当前路径是任何其他具体路径（如直接访问的深层页面、分享页、文档页等），判定为 false，绝不误跳转。
 */
export function isEligibleRootPathForRestore(
  currentPathname: string,
  availablePaths: string[] = []
): boolean {
  const normCurrent = (currentPathname || '').trim().toLowerCase().replace(/\/$/, '') || '/';
  // 1. 系统绝对根入口
  if (normCurrent === '/') return true;

  if (!availablePaths || availablePaths.length === 0) {
    return false;
  }

  const cleanAvailable = availablePaths
    .map((p) => (typeof p === 'string' ? p.trim().toLowerCase().replace(/\/$/, '') : ''))
    .filter(Boolean);

  // 2. 当前正处于所有可用菜单的公共基准父路径（如 /console 或 /platform 等尚未深入具体子功能的父入口）
  const commonBase = computeCommonBasePath(cleanAvailable);
  if (commonBase !== '/' && normCurrent === commonBase) {
    return true;
  }

  // 3. 当前正处于第 1 个默认落地点（默认首屏项）
  const defaultFirstPath = cleanAvailable.find((p) => p !== '/');
  if (defaultFirstPath && normCurrent === defaultFirstPath) {
    return true;
  }

  return false;
}

/**
 * 文档首次加载时的路径。侧栏模块随首包求值，早于用户在店内的后续跳转。
 * 用来区分「从根路径冷启动」和「已经停在子页上」。
 */
const sidebarDocumentEntryPath =
  typeof window !== 'undefined' ? window.location.pathname || '/' : '/'

const sidebarRestoreClosed = new Set<string>()
const sidebarRestoreOpen = new Set<string>()

function isSidebarDocumentEntryRoot(availablePaths: string[]): boolean {
  const entry = (sidebarDocumentEntryPath || '').trim().toLowerCase().replace(/\/$/, '') || '/'
  if (entry === '/') return true
  const common = computeCommonBasePath(availablePaths)
  return common !== '/' && entry === common
}

/**
 * 启动回根自愈的放行窗口。
 *
 * 同一作用域里的多个菜单在同一次同步挂载中都能试一次；当前调用栈结束后窗口关闭。
 * 用户从子页点返回、侧栏再次挂上时窗口已关，不会被立刻拽回上次菜单。
 * 文档入口本身就是子页（例如直接打开 /updates）时一律不恢复。
 */
export function openSidebarAutoRestoreWindow(scope: string, availablePaths: string[] = []): boolean {
  if (!scope || sidebarRestoreClosed.has(scope)) return false
  if (!isSidebarDocumentEntryRoot(availablePaths)) return false
  if (!sidebarRestoreOpen.has(scope)) {
    sidebarRestoreOpen.add(scope)
    queueMicrotask(() => {
      sidebarRestoreOpen.delete(scope)
      sidebarRestoreClosed.add(scope)
    })
  }
  return true
}
