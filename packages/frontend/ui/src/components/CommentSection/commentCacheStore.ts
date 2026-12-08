/**
 * commentCacheStore.ts — 全局评论与互动生态 SWR 内存缓存驱动器
 * 
 * 为全生态所有产品（音乐、社区、内容、商城等）提供秒开（0ms 瞬开）体验。
 * 遵循 300 行死锁红线、LRU 自动淘汰机制与单会话安全规范。
 */

export interface CommentTargetCache<T = any> {
  targetId: string;
  siteKey?: string;
  comments: T[];
  stats?: any;
  totalCount: number;
  totalPages: number;
  page: number;
  targetLikes: number;
  hasLikedTarget: boolean;
  activeTags: string[];
  cachedAt: number;
}

const MAX_CACHE_ENTRIES = 50;
const DEFAULT_MAX_AGE_MS = 5 * 60 * 1000; // 默认 5 分钟内缓存为新鲜数据

// 内存 LRU Map (键为 `${siteKey}:${targetId}`)
const cacheMap = new Map<string, CommentTargetCache>();

function makeCacheKey(targetId: string, siteKey = 'default'): string {
  return `${siteKey}:${targetId}`;
}

/**
 * 获取指定目标的评论缓存
 * @param targetId 目标实体 ID（如歌曲 ID、文章 ID 等）
 * @param siteKey 业务站点标识，默认 'default'
 * @param maxAgeMs 允许的最大有效时长（毫秒），若超出则返回 null，不传则使用默认 5 分钟
 */
export function getCommentCache<T = any>(
  targetId: string,
  siteKey = 'default',
  maxAgeMs = DEFAULT_MAX_AGE_MS
): CommentTargetCache<T> | null {
  if (!targetId) return null;
  const key = makeCacheKey(targetId, siteKey);
  const entry = cacheMap.get(key);
  if (!entry) return null;

  // 刷新 LRU 访问顺序
  cacheMap.delete(key);
  cacheMap.set(key, entry);

  // 检查过期时间
  if (Date.now() - entry.cachedAt > maxAgeMs) {
    return null;
  }

  return entry as CommentTargetCache<T>;
}

/**
 * 存储或更新指定目标的评论缓存
 */
export function setCommentCache<T = any>(
  targetId: string,
  data: Partial<CommentTargetCache<T>>,
  siteKey = 'default'
): void {
  if (!targetId) return;
  const key = makeCacheKey(targetId, siteKey);
  const existing = cacheMap.get(key);

  const newEntry: CommentTargetCache<T> = {
    targetId,
    siteKey,
    comments: data.comments ?? existing?.comments ?? [],
    stats: data.stats ?? existing?.stats ?? { total_reviews: 0, avg_rating: 5 },
    totalCount: data.totalCount ?? existing?.totalCount ?? 0,
    totalPages: data.totalPages ?? existing?.totalPages ?? 1,
    page: data.page ?? existing?.page ?? 1,
    targetLikes: data.targetLikes ?? existing?.targetLikes ?? 0,
    hasLikedTarget: data.hasLikedTarget ?? existing?.hasLikedTarget ?? false,
    activeTags: data.activeTags ?? existing?.activeTags ?? [],
    cachedAt: Date.now(),
  };

  if (cacheMap.has(key)) {
    cacheMap.delete(key);
  } else if (cacheMap.size >= MAX_CACHE_ENTRIES) {
    // 超过容量淘汰最旧访问项
    const oldestKey = cacheMap.keys().next().value;
    if (oldestKey) cacheMap.delete(oldestKey);
  }

  cacheMap.set(key, newEntry);
}

/**
 * 局部增量修改指定目标的评论缓存（如点赞某条评论、局部追加评论等）
 */
export function updateCommentCache<T = any>(
  targetId: string,
  updater: (prev: CommentTargetCache<T>) => Partial<CommentTargetCache<T>>,
  siteKey = 'default'
): void {
  if (!targetId) return;
  const key = makeCacheKey(targetId, siteKey);
  const existing = cacheMap.get(key);
  if (!existing) return;

  const updatedPartial = updater(existing as CommentTargetCache<T>);
  setCommentCache(targetId, updatedPartial, siteKey);
}

/**
 * 清除指定目标的缓存
 */
export function invalidateCommentCache(targetId: string, siteKey = 'default'): void {
  const key = makeCacheKey(targetId, siteKey);
  cacheMap.delete(key);
}

/**
 * 清空全部评论缓存
 */
export function clearAllCommentCache(): void {
  cacheMap.clear();
}
