import { createSignal, createMemo, untrack, type Accessor, createEffect, onCleanup, createTrackedEffect } from '../utils/solidCompat';

export interface TabCacheRecord<T = any> {
  data: T | null;
  page: number;
  pageSize: number;
  filters: Record<string, any>;
  fetchedAt: number;
}

export interface UseTabKeepAliveStateOptions<TData = any> {
  /** 当前激活的 Tab 标识 getter（如 activeType()） */
  activeTab: () => string;
  /** 数据加载函数 */
  fetcher: (params: {
    tab: string;
    page: number;
    pageSize: number;
    filters: Record<string, any>;
    isSilent: boolean;
  }) => Promise<TData>;
  /** 默认每页条数，默认 10 */
  defaultPageSize?: number;
  /** 缓存新鲜度毫秒数，默认 5 分钟 (300,000ms)。新鲜期内切换 0ms 纯缓存展示；过期则先展示缓存并后台静默验鲜 */
  staleTime?: number;
  /** 初始过滤条件 */
  initialFilters?: Record<string, any>;
}

export interface UseTabKeepAliveStateResult<TData = any> {
  /** 当前激活 Tab 的数据（切 Tab 时 0ms 同步返回缓存，杜绝空白或 Loading 闪烁） */
  data: Accessor<TData | null>;
  /** 是否处于加载中（仅当当前 Tab 首次加载且无任何缓存时为 true） */
  loading: Accessor<boolean>;
  /** 是否正在后台静默验鲜 */
  revalidating: Accessor<boolean>;
  /** 当前激活 Tab 的专属页码 */
  page: Accessor<number>;
  setPage: (page: number) => void;
  /** 当前激活 Tab 的每页大小 */
  pageSize: Accessor<number>;
  setPageSize: (size: number) => void;
  /** 当前激活 Tab 的过滤条件 */
  filters: Accessor<Record<string, any>>;
  setFilters: (filters: Record<string, any> | ((prev: Record<string, any>) => Record<string, any>)) => void;
  /** 主动刷新当前 Tab（force=true 时强制清空当前缓存重新拉取） */
  refetch: (force?: boolean) => Promise<void>;
  /** 使指定 Tab 缓存失效 */
  invalidate: (tabKey?: string) => void;
  /** 清空所有 Tab 缓存（常用于切换账号、切换租户或实例变动） */
  clearAll: () => void;
}

/**
 * 🌟 全生态通用 Tab 控制器级数据保活 Hook (useTabKeepAliveState)
 * 专为「顶部 Tab 栏 + 底部复用 ProTable/列表」的控制器架构设计：
 * 1. 0ms 秒切：点击切换 Tab 时，同步返回上一状态，绝不呈现空白或全局 Loading。
 * 2. 状态隔离：各 Tab 独立保留各自的分页页码、筛选器输入与缓存数据。
 * 3. SWR 渐进验鲜：超期时平滑静默刷新，不打扰用户浏览。
 */
export function useTabKeepAliveState<TData = any>(
  options: UseTabKeepAliveStateOptions<TData>,
): UseTabKeepAliveStateResult<TData> {
  const defaultPageSize = options.defaultPageSize ?? 10;
  const staleTime = options.staleTime ?? 300_000;

  // 内部维护 Tab 缓存字典（非持久化内存池）
  const [cacheMap, setCacheMap] = createSignal<Record<string, TabCacheRecord<TData>>>({});
  const [loading, setLoading] = createSignal(false);
  const [revalidating, setRevalidating] = createSignal(false);

  // 辅助获取当前 Tab 缓存或初始值
  const currentEntry = createMemo<TabCacheRecord<TData>>(() => {
    const key = options.activeTab();
    const entry = cacheMap()[key];
    if (entry) return entry;
    return {
      data: null,
      page: 1,
      pageSize: defaultPageSize,
      filters: options.initialFilters || {},
      fetchedAt: 0,
    };
  });

  const data = createMemo<TData | null>(() => currentEntry().data);
  const page = createMemo<number>(() => currentEntry().page);
  const pageSize = createMemo<number>(() => currentEntry().pageSize);
  const filters = createMemo<Record<string, any>>(() => currentEntry().filters);

  let fetchSeq = 0;

  // 核心拉取调度逻辑
  const executeFetch = async (
    targetTab: string,
    p: number,
    ps: number,
    f: Record<string, any>,
    force: boolean = false,
  ) => {
    const seq = ++fetchSeq;
    const existing = untrack(() => cacheMap()[targetTab]);
    const hasCachedData = Boolean(existing && existing.data !== null);

    if (hasCachedData && !force) {
      setRevalidating(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await options.fetcher({
        tab: targetTab,
        page: p,
        pageSize: ps,
        filters: f,
        isSilent: hasCachedData && !force,
      });

      if (seq === fetchSeq) {
        setCacheMap((prev) => ({
          ...prev,
          [targetTab]: {
            data: res,
            page: p,
            pageSize: ps,
            filters: f,
            fetchedAt: Date.now(),
          },
        }));
      }
    } catch {
      // 保持原有缓存不抹平，避免网络波动造成白屏
    } finally {
      if (seq === fetchSeq) {
        setLoading(false);
        setRevalidating(false);
      }
    }
  };

  // 监听 activeTab() 变化，自动决策「即切即显」或「按需拉取」
  createTrackedEffect(() => {
    const curTab = options.activeTab();
    if (!curTab) return;

    const entry = untrack(() => cacheMap()[curTab]);
    const now = Date.now();

    if (!entry || entry.data === null) {
      // 首次访问该 Tab：无缓存，标准拉取
      void executeFetch(curTab, 1, defaultPageSize, options.initialFilters || {}, false);
    } else if (now - entry.fetchedAt > staleTime) {
      // 超过新鲜期：保持现有数据展示，后台静默验鲜
      void executeFetch(curTab, entry.page, entry.pageSize, entry.filters, false);
    }
  });

  const setPage = (nextPage: number) => {
    const curTab = untrack(options.activeTab);
    const entry = untrack(currentEntry);
    setCacheMap((prev) => ({
      ...prev,
      [curTab]: {
        ...entry,
        page: nextPage,
      },
    }));
    void executeFetch(curTab, nextPage, entry.pageSize, entry.filters, true);
  };

  const setPageSize = (nextSize: number) => {
    const curTab = untrack(options.activeTab);
    const entry = untrack(currentEntry);
    setCacheMap((prev) => ({
      ...prev,
      [curTab]: {
        ...entry,
        pageSize: nextSize,
        page: 1,
      },
    }));
    void executeFetch(curTab, 1, nextSize, entry.filters, true);
  };

  const setFilters = (
    nextFilters: Record<string, any> | ((prev: Record<string, any>) => Record<string, any>),
  ) => {
    const curTab = untrack(options.activeTab);
    const entry = untrack(currentEntry);
    const resolved =
      typeof nextFilters === 'function' ? nextFilters(entry.filters) : nextFilters;

    setCacheMap((prev) => ({
      ...prev,
      [curTab]: {
        ...entry,
        filters: resolved,
        page: 1,
      },
    }));
    void executeFetch(curTab, 1, entry.pageSize, resolved, true);
  };

  const refetch = async (force: boolean = true) => {
    const curTab = untrack(options.activeTab);
    const entry = untrack(currentEntry);
    await executeFetch(curTab, entry.page, entry.pageSize, entry.filters, force);
  };

  const invalidate = (tabKey?: string) => {
    const target = tabKey || untrack(options.activeTab);
    setCacheMap((prev) => {
      const next = { ...prev };
      delete next[target];
      return next;
    });
  };

  const clearAll = () => {
    setCacheMap({});
  };

  return {
    data,
    loading,
    revalidating,
    page,
    setPage,
    pageSize,
    setPageSize,
    filters,
    setFilters,
    refetch,
    invalidate,
    clearAll,
  };
}
