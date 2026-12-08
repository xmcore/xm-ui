import { omit, merge, Dynamic, createSignal, type Accessor, type JSX, For, Show } from '../utils/solidCompat';
import { type EmptyProps, Empty } from './Empty';
import { InfiniteScroll } from './InfiniteScroll';
import { InlineLoading } from './InlineLoading';
export interface ScrollLoadListProps<T> {
  /** 列表数据（可传 Signal getter 或静态数组） */
  items: Accessor<readonly T[]> | readonly T[]
  /** 首次加载（列表尚无数据时展示全幅加载） */
  loading?: boolean | (() => boolean)
  /** 触底加载更多进行中 */
  loadingMore?: boolean | (() => boolean)
  /** 是否还可能还有更多 */
  hasMore?: boolean | (() => boolean)
  onLoadMore?: () => void
  /** 传给 InfiniteScroll，默认 48 */
  loadMoreThreshold?: number
  loadingText?: string
  noMoreText?: string
  idleText?: string
  throttleMs?: number
  chainWhileVisible?: boolean
  /** 外层包裹 class */
  class?: string
  /** 可滚动区域 class */
  scrollClass?: string
  /** 列表根标签 */
  listTag?: 'ul' | 'ol' | 'div'
  listClass?: string
  /** 无数据时的占位；不传则使用默认 Empty */
  empty?: JSX.Element
  emptyProps?: EmptyProps
  /** 行内容：由调用方实现，容器只负责滚动与加载态 */
  children: (item: T, index: number) => JSX.Element
}

const defaultEmptyProps: EmptyProps = {
  icon: 'i-carbon-list border mb-2 border-transparent text-3xl text-[var(--text-ghost)]',
  description: '暂无数据',
}

/**
 * 带触底加载的滚动列表容器：首屏加载、底部「加载中 / 没有更多了」、render-prop 行内容。
 * 依赖 {@link InfiniteScroll} + {@link InlineLoading}，适用于聊天列表、通讯录等。
 */
export function ScrollLoadList<T>(props: ScrollLoadListProps<T>) {

  const m = merge(
    {
      loading: false,
      loadingMore: false,
      hasMore: true,
      loadMoreThreshold: 48,
      listTag: 'ul' as const,
      listClass: 'list-none p-0 m-0',
    },
    props,
  )

  const [scrollEl, setScrollEl] = createSignal<HTMLDivElement | null>(null)
  const scrollRoot = () => scrollEl()

  const getItems = () => {
    // 修复：SolidJS 2.0 下 omit->merge(merge) 代理链对"函数型 props(items 访问器)"转发可能丢失，
    // 导致本作用域拿到的是 undefined/[]。这里直接从原始 reactive props 读取访问器并调用，绕开该脆弱链路。
    const raw = (props as any).items !== undefined ? (props as any).items : (m as any).items
    if (typeof raw === 'function') {
      return (raw as Accessor<readonly T[]>)() || []
    }
    return (raw as readonly T[]) || []
  }

  // 其余待确认可能被 merge 链丢失的响应式/函数型 props，统一从原始 props 读取（以 props 为先，m 兜底）
  const pv = (key: string, fallback: any) => {
    const v = (props as any)[key]
    return v !== undefined ? v : (m as any)[key] !== undefined ? (m as any)[key] : fallback
  }

  const isLoading = () => {
    const v = pv('loading', false)
    return typeof v === 'function' ? (v as () => boolean)() : !!v
  }

  const isLoadingMore = () => {
    const v = pv('loadingMore', false)
    return typeof v === 'function' ? (v as () => boolean)() : !!v
  }

  const isHasMore = () => {
    const v = pv('hasMore', true)
    return typeof v === 'function' ? (v as () => boolean)() : !!v
  }

  const onLoadMore = () => pv('onLoadMore', undefined) as (() => void) | undefined
  const renderChild = (item: T, i: number): any => {
    const fn = pv('children', undefined) as ((item: T, index: number) => JSX.Element) | undefined
    return fn ? fn(item, i) : null
  }

  const showFooter = () => getItems().length > 0 && !!onLoadMore()

  return (
    <div class={`flex flex-col min-h-0 flex-1 ${(m as any).class ?? ''}`}>
      <div
        ref={setScrollEl}
        class={
          (m as any).scrollClass ??
          'flex-1 overflow-y-auto min-h-0 xm-scrollbar'
        }
      >
        <Show when={isLoading() && getItems().length === 0}>
          <div class="py-10 flex justify-center items-center">
            <InlineLoading
              appearance="plain"
              layout="stacked"
              variant="brand"
              compact
              iconClass="i-carbon-circle-dash animate-spin text-2xl text-[var(--brand)]"
              message={
                <span class="text-sm text-[var(--text-muted)]">
                  {(m as any).loadingText || '加载中…'}
                </span>
              }
            />
          </div>
        </Show>

        <Show when={!isLoading() && getItems().length === 0}>
          {(m as any).empty ?? <Empty {...{ ...defaultEmptyProps, ...(m as any).emptyProps }} />}
        </Show>

        <Show when={getItems().length > 0}>
          <Dynamic component={(m as any).listTag ?? 'ul'} class={(m as any).listClass}>
            <For keyed={false} each={getItems() as T[]}>{(item, i) => renderChild(item(), i)}</For>
          </Dynamic>
        </Show>

        <Show when={showFooter()}>
          <InfiniteScroll
            loading={isLoadingMore()}
            hasMore={isHasMore()}
            onLoadMore={() => onLoadMore()?.()}
            offset={(m as any).loadMoreThreshold ?? 48}
            throttleMs={(m as any).throttleMs}
            chainWhileVisible={(m as any).chainWhileVisible}
            scrollRoot={scrollRoot}
            idleText={(m as any).idleText}
            loadingText={(m as any).loadingText || '加载中…'}
            noMoreText={(m as any).noMoreText || '没有更多了'}
          />
        </Show>
      </div>
    </div>
  )
}
