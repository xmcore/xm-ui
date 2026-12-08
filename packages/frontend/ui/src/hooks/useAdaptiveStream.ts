import { createSignal, createMemo, createEffect, on } from '../utils/solidCompat'

export interface UseAdaptiveStreamOptions<T> {
  /** 完整数据源数组（响应式访问器） */
  items: () => readonly T[]
  /** 每次触底追加的批次大小，默认 15 */
  batchSize?: number
  /** 首次渲染的展示条数，默认与 batchSize 一致 */
  initialCount?: number
}

/**
 * useAdaptiveStream — 移动端与全端通用的轻量流式分批展示 Hook
 * 
 * 核心设计：
 * 针对前端已有或已检索的全量数据，在移动端杜绝一次性挂载数百个 DOM 节点导致掉帧卡死。
 * 首屏只向视图暴露前 N 条，随着滚动触底平滑追加暴露，切换分类/搜索时自动安全重置。
 */
export function useAdaptiveStream<T>(options: UseAdaptiveStreamOptions<T>) {
  const batchSize = options.batchSize ?? 15
  const initial = options.initialCount ?? batchSize

  const [visibleCount, setVisibleCount] = createSignal(initial)

  // 当外部数据源引用或内容变化时（如用户切换分类、输入关键词），自动重置回首屏数量
  createEffect(
  options.items,
  () => {
    setVisibleCount(initial)
  }
)

  const total = createMemo(() => options.items().length)
  const displayedItems = createMemo(() => options.items().slice(0, visibleCount()))
  const hasMore = createMemo(() => visibleCount() < total())

  const loadMore = () => {
    if (hasMore()) {
      setVisibleCount(prev => Math.min(prev + batchSize, total()))
    }
  }

  const reset = () => setVisibleCount(initial)

  return {
    displayedItems,
    total,
    hasMore,
    loadMore,
    reset,
    visibleCount,
  }
}
