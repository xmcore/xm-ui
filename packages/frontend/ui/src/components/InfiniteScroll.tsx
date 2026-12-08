import { onCleanup, createEffect, Show, createTrackedEffect } from '../utils/solidCompat';
import { InlineLoading } from './InlineLoading';
export interface InfiniteScrollProps {
  /** 是否正在加载新数据 */
  loading: boolean
  /** 是否还有更多数据 */
  hasMore: boolean
  /** 触发加载的回调函数 */
  onLoadMore: () => void
  /** 距离底部多少像素时触发加载，默认 300 */
  offset?: number
  /** 自定义加载中的提示文案 */
  loadingText?: string
  /** 自定义没有更多数据的提示文案 */
  noMoreText?: string
  /** 尚有更多但尚未进入加载态时的占位提示文案 */
  idleText?: string
  /** 触发防抖节流间隔（ms），默认 320，本地同步分页可设为 80 */
  throttleMs?: number
  /**
   * 局部滚动容器（如 overflow-y-auto 的外层 div）。
   * 传入后 IntersectionObserver 使用该 root，且不再监听 window 滚动；
   * 不传则保持旧行为：监听 window + 视口检测（适合整页滚动）。
   */
  scrollRoot?: () => HTMLElement | null | undefined
  /**
   * 为 true 时：一次加载结束后若哨兵仍在可视区内，会自动再调一次 onLoadMore（用于纯接口分页补满一屏）。
   * 默认 false：避免短列表下与 IntersectionObserver 叠加连续触发（例如 UIA 场景两次无新增即误判「没有更多」）。
   */
  chainWhileVisible?: boolean
}

/**
 * 无限滚动尾部：触底加载更多 / 没有更多。
 * 与 InlineLoading 视觉统一。
 */
export function InfiniteScroll(props: InfiniteScrollProps) {
  let sentinelRef!: HTMLDivElement

  let lastTriggerTime = 0
  const threshold = () => props.offset ?? 300
  const minInterval = () => props.throttleMs ?? 320

  const handleWindowScroll = () => {
    if (props.scrollRoot) return
    if (props.loading || !props.hasMore) return
    const el = sentinelRef
    if (!el || el.offsetParent === null) return
    const now = Date.now()
    if (now - lastTriggerTime < minInterval()) return

    const off = threshold()
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - off) {
      lastTriggerTime = now
      props.onLoadMore()
    }
  }

  createTrackedEffect(() => {
    if (props.scrollRoot) return
    window.addEventListener('scroll', handleWindowScroll, { passive: true })
    onCleanup(() => window.removeEventListener('scroll', handleWindowScroll))
  })

  createTrackedEffect(() => {
    const el = sentinelRef
    if (!el) return
    const margin = `${threshold()}px`
    // 必须响应式读取 scrollRoot，避免首帧 ref 未就绪时误用 viewport 导致内层滚动永不触底
    const root = props.scrollRoot ? props.scrollRoot() ?? null : null
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0]
        if (!entry || !entry.isIntersecting) return
        // 🛡️ 深度防御：若哨兵元素或父级处于 display:none (offsetParent 为 null 且尺寸为 0)，严禁触发加载
        if (el.offsetParent === null && el.getClientRects().length === 0) return
        if (props.loading || !props.hasMore) return
        const now = Date.now()
        if (now - lastTriggerTime < minInterval()) return
        lastTriggerTime = now
        props.onLoadMore()
      },
      { root: root ?? undefined, rootMargin: margin, threshold: 0 },
    )
    observer.observe(el)
    onCleanup(() => observer.disconnect())
  })

  /** 加载结束后哨兵仍可见时再拉一页（内层滚动区常见：须先上滑再下滑才触发的 bug） */
  createTrackedEffect(() => {
    if (!props.chainWhileVisible) return
    if (props.scrollRoot) props.scrollRoot()
    if (props.loading || !props.hasMore) return
    const el = sentinelRef
    if (!el || (el.offsetParent === null && el.getClientRects().length === 0)) return
    const off = threshold()
    requestAnimationFrame(() => {
      if (props.loading || !props.hasMore) return
      const now = Date.now()
      if (now - lastTriggerTime < minInterval()) return
      const rootEl = props.scrollRoot ? props.scrollRoot() : null
      if (rootEl) {
        const sr = el.getBoundingClientRect()
        const rr = rootEl.getBoundingClientRect()
        if (sr.top <= rr.bottom + off) {
          lastTriggerTime = now
          props.onLoadMore()
        }
      } else {
        const rect = el.getBoundingClientRect()
        if (rect.top <= window.innerHeight + off) {
          lastTriggerTime = now
          props.onLoadMore()
        }
      }
    })
  })

  return (
    <div
      ref={sentinelRef}
      class="py-4 text-center flex flex-col items-center justify-center opacity-90 w-full min-h-[52px] shrink-0"
    >
      <Show
        when={props.hasMore}
        fallback={
          <span class="text-[var(--text-ghost)] text-xs tracking-wide">
            {props.noMoreText || '没有更多了'}
          </span>
        }
      >
        <Show
          when={props.loading}
          fallback={
            <span class="text-[var(--text-ghost)] text-xs tracking-wide">
              {props.idleText || '下滑自动加载更多…'}
            </span>
          }
        >
          <InlineLoading
            appearance="plain"
            layout="stacked"
            variant="brand"
            compact
            iconClass="i-carbon-circle-dash animate-spin text-xl text-[var(--brand)]"
            message={
              <span class="text-xs font-normal text-[var(--text-muted)]">
                {props.loadingText || '加载中…'}
              </span>
            }
          />
        </Show>
      </Show>
    </div>
  )
}
