import { onSettled, createSignal, JSX, Show } from '../utils/solidCompat'

export interface AdaptiveStreamContainerProps {
  /** 是否还有更多数据待加载 */
  hasMore: boolean
  /** 触发加载更多的回调 */
  onLoadMore: () => void
  /** 是否处于加载中 */
  loading?: boolean
  /** 数据总量（用于底栏统计呈现） */
  total?: number
  /** 当前已呈现条数 */
  currentCount?: number
  /** 没有更多数据时的提示文案 */
  noMoreText?: string
  /** 正在加载时的提示文案 */
  loadingText?: string
  /** 外部指定的局部滚动容器，默认通过自动视口/滚动根节点检测 */
  scrollRoot?: () => HTMLElement | null | undefined
  /** 触底距离阈值，默认 100px */
  threshold?: number
  /** 容器内容插槽 */
  children?: JSX.Element
  /** 外层容器样式 */
  class?: string
}

/**
 * 全生态通用的自适应流式滚动容器 (AdaptiveStreamContainer)
 * 
 * 核心设计：
 * - 结合哨兵探针与 IntersectionObserver 自动监听触底
 * - 自动节流，杜绝快速滚动引发的高频并发回调
 * - 底部集成统一的「加载中动画」与「已加载全部 X 条数据」浅色纯净标线
 * 遵循 SolidJS 2.0 规范与 300 行死锁红线。
 */
export function AdaptiveStreamContainer(props: AdaptiveStreamContainerProps) {
  let sentinelRef: HTMLDivElement | undefined
  const [throttleLock, setThrottleLock] = createSignal(false)

  const handleTrigger = () => {
    if (props.loading || !props.hasMore || throttleLock()) return
    setThrottleLock(true)
    props.onLoadMore()
    setTimeout(() => {
      setThrottleLock(false)
    }, 450)
  }

  onSettled(() => {
    if (!sentinelRef || typeof IntersectionObserver === 'undefined') return

    const rootEl = props.scrollRoot ? props.scrollRoot() ?? null : null
    const margin = `${props.threshold ?? 100}px`

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (entry && entry.isIntersecting && props.hasMore && !props.loading && !throttleLock()) {
          handleTrigger()
        }
      },
      { root: rootEl, rootMargin: margin, threshold: 0 }
    )

    observer.observe(sentinelRef)

    return () => {
      observer.disconnect()
    };
  })

  return (
    <div class={`w-full flex flex-col ${props.class || ''}`}>
      {props.children}

      {/* ═══ 尾部流式状态与触底探针 ═══ */}
      <div ref={sentinelRef} class="w-full py-3 flex flex-col items-center justify-center select-none shrink-0">
        <Show
          when={props.hasMore}
          fallback={
            <Show when={props.total !== undefined ? props.total > 0 : true}>
              <div class="text-[11px] text-[var(--text-muted,#9ca3af)] font-mono py-1">
                {props.noMoreText || (props.total !== undefined ? `已加载全部 ${props.total} 条数据` : '已加载全部数据')}
              </div>
            </Show>
          }
        >
          <div
            onClick={handleTrigger}
            class="px-3.5 py-1.5 rounded-xl bg-[var(--bg-card,#ffffff)] border border-[var(--border)] text-xs text-[var(--text-secondary)] hover:text-[var(--brand)] hover:border-[var(--brand)] active:scale-95 transition-all shadow-2xs flex items-center gap-2 cursor-pointer"
          >
            <Show
              when={props.loading || throttleLock()}
              fallback={<span class="i-carbon-chevron-down text-sm text-[var(--text-muted)]" />}
            >
              <span class="i-carbon-renew animate-spin text-sm text-[var(--brand)]" />
            </Show>
            <span>
              {props.loading || throttleLock()
                ? (props.loadingText || '正在加载...')
                : (props.total !== undefined && props.currentCount !== undefined
                    ? `加载更多 (已展示 ${props.currentCount} / 共 ${props.total} 条)`
                    : '滑动或点击加载更多')}
            </span>
          </div>
        </Show>
      </div>
    </div>
  )
}
