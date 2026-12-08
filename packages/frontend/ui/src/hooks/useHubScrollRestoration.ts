import { onCleanup, type Accessor, createTrackedEffect } from '../utils/solidCompat';

export interface HubSavedState {
  scrollTop: number;
  selectedCategory?: string;
  searchQuery?: string;
  timestamp: number;
}

export interface UseHubScrollRestorationOptions {
  storageKey: () => string;
  containerRef: Accessor<HTMLElement | null>;
  enabled?: () => boolean;
}

// 内存级高速缓存，加速同会话内无缝读取
const memoryCache = new Map<string, HubSavedState>();

export function clearHubMemoryCache() {
  memoryCache.clear();
}

function getSessionState(key: string): HubSavedState | null {
  if (memoryCache.has(key)) {
    return memoryCache.get(key) || null;
  }
  if (typeof window === 'undefined' || !window.sessionStorage) return null;
  try {
    const raw = window.sessionStorage.getItem(`xm_hub_scroll_${encodeURIComponent(key)}`);
    if (raw) {
      const parsed = JSON.parse(raw) as HubSavedState;
      memoryCache.set(key, parsed);
      return parsed;
    }
  } catch {
    // 忽略受限环境
  }
  return null;
}

function setSessionState(key: string, state: HubSavedState) {
  memoryCache.set(key, state);
  if (typeof window === 'undefined' || !window.sessionStorage) return;
  try {
    window.sessionStorage.setItem(`xm_hub_scroll_${encodeURIComponent(key)}`, JSON.stringify(state));
  } catch {
    // 忽略配额超限
  }
}

/**
 * useHubScrollRestoration — 卡片矩阵中心与 Hub 页面滚动位置与浏览态无缝记忆 Hook
 *
 * 核心特性：
 * 1. 自动追踪并持久化用户在 Hub 矩阵中的垂直滚动深度与分类/搜索过滤状态；
 * 2. 毫秒级抗重排还原调度（Microtask -> rAF -> 多段定时器），突破 SolidJS 子卡片异步排版高度钳制；
 * 3. 人体工学中断感知：用户一旦发生手势滚轮 (wheel / touchmove) 立即释放接管，绝不与用户对抗；
 * 4. 离开即落盘：在卡片点击、路由卸载瞬时同步持久化，杜绝时序遗漏。
 */
export function useHubScrollRestoration(options: UseHubScrollRestorationOptions) {
  const isEnabled = () => (options.enabled ? options.enabled() : true);
  const cacheKey = () => options.storageKey();

  const saved = getSessionState(cacheKey());
  const initialCategory = saved?.selectedCategory || 'all';
  const initialSearchQuery = saved?.searchQuery || '';

  let currentCategory = initialCategory;
  let currentSearchQuery = initialSearchQuery;
  let isRestoring = false;
  let saveTimer: any = null;
  let disposed = false;
  const restoreTimeouts: ReturnType<typeof setTimeout>[] = [];
  let restoreRaf: number | undefined;

  const getScrollTop = (): number => {
    const el = options.containerRef();
    if (!el) return 0;
    if (el.scrollTop > 0) return el.scrollTop;
    const parentScroll = el.closest('.xm-scrollbar-viewport, .custom-scrollbar') as HTMLElement | null;
    return parentScroll?.scrollTop || 0;
  };

  const persistState = (immediate = false) => {
    if (!isEnabled()) return;
    const currentTop = getScrollTop();
    const state: HubSavedState = {
      scrollTop: currentTop,
      selectedCategory: currentCategory,
      searchQuery: currentSearchQuery,
      timestamp: Date.now(),
    };

    if (immediate) {
      if (saveTimer) clearTimeout(saveTimer);
      setSessionState(cacheKey(), state);
    } else {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(() => {
        setSessionState(cacheKey(), state);
      }, 100);
    }
  };

  const updateFilterState = (cat: string, query: string) => {
    currentCategory = cat;
    currentSearchQuery = query;
  };

  const handleScroll = () => {
    if (!isEnabled()) return;
    persistState(false);
  };

  const cancelRestoreSchedulers = () => {
    isRestoring = false;
    if (restoreRaf !== undefined) {
      cancelAnimationFrame(restoreRaf);
      restoreRaf = undefined;
    }
    while (restoreTimeouts.length) {
      clearTimeout(restoreTimeouts.pop()!);
    }
  };

  const restoreScrollPosition = () => {
    if (disposed || !isEnabled()) return;
    const state = getSessionState(cacheKey());
    const targetTop = state?.scrollTop || 0;
    if (targetTop <= 0) return;

    cancelRestoreSchedulers();
    isRestoring = true;
    let attempts = 0;
    const maxAttempts = 25;

    const tryApply = () => {
      if (disposed || !isRestoring) return;
      const el = options.containerRef();
      if (!el) return;

      el.scrollTop = targetTop;
      const parentScroll = el.closest('.xm-scrollbar-viewport, .custom-scrollbar') as HTMLElement | null;
      if (parentScroll && parentScroll.scrollHeight > parentScroll.clientHeight) {
        parentScroll.scrollTop = targetTop;
      }

      attempts++;
      const current = getScrollTop();
      if (Math.abs(current - targetTop) <= 5 || attempts >= maxAttempts) {
        isRestoring = false;
      } else {
        restoreRaf = requestAnimationFrame(tryApply);
      }
    };

    queueMicrotask(tryApply);
    restoreRaf = requestAnimationFrame(tryApply);
    for (const ms of [30, 80, 160, 320, 600]) {
      restoreTimeouts.push(setTimeout(tryApply, ms));
    }
  };

  // 监听容器挂载与用户手势交互（必须 return disposer，禁止在 createTrackedEffect 内 onCleanup）
  createTrackedEffect(() => {
    const el = options.containerRef();
    if (!el || !isEnabled() || disposed) return;

    const onUserInteraction = () => {
      isRestoring = false;
      persistState(false);
    };

    el.addEventListener('wheel', onUserInteraction, { passive: true });
    el.addEventListener('touchmove', onUserInteraction, { passive: true });

    restoreScrollPosition();

    return () => {
      cancelRestoreSchedulers();
      el.removeEventListener('wheel', onUserInteraction);
      el.removeEventListener('touchmove', onUserInteraction);
    };
  });

  onCleanup(() => {
    disposed = true;
    cancelRestoreSchedulers();
    if (saveTimer) clearTimeout(saveTimer);
    persistState(true);
  });

  return {
    initialCategory,
    initialSearchQuery,
    updateFilterState,
    handleScroll,
    saveImmediately: () => persistState(true),
    restoreScrollPosition,
  };
}
