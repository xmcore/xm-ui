import { onSettled, createSignal, Show } from 'solid-js'

export interface ProTableMobilePaginationProps {
  page: number
  pageSize: number
  total: number
  currentCount?: number
  loading?: boolean
  onLoadMore: () => void
}

/**
 * 移动端流式触底加载组件 (ProTableMobilePagination)
 * 替代复杂的桌面端横向页码条，提供自然触底与点击追加的加载体验。
 */
export function ProTableMobilePagination(props: ProTableMobilePaginationProps) {
  let sentinelRef: HTMLDivElement | undefined
  const [observerActive, setObserverActive] = createSignal(true)

  const currentDisplayed = () => {
    if (typeof props.currentCount === 'number') {
      return Math.min(props.currentCount, props.total)
    }
    return Math.min(props.page * props.pageSize, props.total)
  }

  const hasMore = () => currentDisplayed() < props.total

  onSettled(() => {
    if (!sentinelRef || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry && entry.isIntersecting && hasMore() && !props.loading && observerActive()) {
          // 防止短时间频繁触发
          setObserverActive(false)
          props.onLoadMore()
          setTimeout(() => setObserverActive(true), 600)
        }
      },
      { rootMargin: '100px' }
    )

    observer.observe(sentinelRef)

    return () => {
      observer.disconnect()
    };
  })

  return (
    <div class="w-full py-3 flex flex-col items-center justify-center select-none">
      <Show
        when={hasMore()}
        fallback={
          <div class="text-[11px] text-[var(--text-muted)] font-mono py-1">
            已加载全部 {props.total} 条数据
          </div>
        }
      >
        <div ref={sentinelRef} class="w-full flex justify-center">
          <button
            type="button"
            onClick={() => {
              if (!props.loading) props.onLoadMore()
            }}
            disabled={props.loading}
            class="px-4 py-2 rounded-xl bg-[var(--bg-card,#ffffff)] border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:text-[var(--brand)] hover:border-[var(--brand)] active:scale-95 transition-all shadow-2xs flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Show
              when={props.loading}
              fallback={<span class="i-carbon-chevron-down text-sm" />}
            >
              <span class="i-carbon-renew animate-spin text-sm text-[var(--brand)]" />
            </Show>
            <span>
              {props.loading
                ? '正在加载...'
                : `加载更多 (已加载 ${currentDisplayed()} / 共 ${props.total} 条)`}
            </span>
          </button>
        </div>
      </Show>
    </div>
  )
}
