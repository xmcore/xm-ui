import { onCleanup, createSignal, createMemo, type JSX, For, Show, createTrackedEffect } from '../utils/solidCompat';
export interface CarouselItem {
  key?: string
  content: JSX.Element
  label?: string
}

export interface CarouselProps {
  items: CarouselItem[]
  /** 自动播放间隔时间（毫秒），默认 5000。为 0 则关闭自动播放 */
  interval?: number
  /** 是否自动播放，默认 true */
  autoPlay?: boolean
  /** 是否显示底部指示点，默认 true */
  showDots?: boolean
  /** 是否显示两侧切换箭头，默认 true */
  showArrows?: boolean
  /** 切换方式：'slide' (滑动) | 'fade' (淡入淡出)，默认 'slide' */
  effect?: 'slide' | 'fade'
  /** 初始激活索引，默认 0 */
  initial?: number
  /** 受控激活索引 */
  activeIndex?: number
  /** 索引改变时的回调 */
  onChange?: (index: number) => void
  /** 容器额外样式类 */
  class?: string
  /** 容器高度，例如 '400px', '100%'，默认 'auto' */
  height?: string | number
}

export function Carousel(props: CarouselProps) {
  const [internal, setInternal] = createSignal(props.initial ?? 0)
  const [isHovered, setIsHovered] = createSignal(false)

  // Memoize props.items to prevent re-evaluation in async contexts
  const memoizedItems = createMemo(() => props.items)

  /** 受控直读 activeIndex，非受控用 internal——禁止 effect 中继 */
  const current = () => (props.activeIndex !== undefined ? props.activeIndex : internal())

  const count = () => memoizedItems().length
  const safeCurrent = () => (count() > 0 ? Math.min(Math.max(0, current()), count() - 1) : 0)
  const intervalTime = () => props.interval ?? 5000
  const isAutoPlayEnabled = () => (props.autoPlay ?? true) && intervalTime() > 0 && count() > 1
  const effectType = () => props.effect ?? 'slide'

  // 定时器自动轮播逻辑
  createTrackedEffect(() => {
    if (!isAutoPlayEnabled() || isHovered()) return

    const timer = setInterval(() => {
      next()
    }, intervalTime())

    onCleanup(() => {
      clearInterval(timer)
    })
  })

  const next = () => {
    if (count() <= 1) return
    const nextIdx = (safeCurrent() + 1) % count()
    goTo(nextIdx)
  }

  const prev = () => {
    if (count() <= 1) return
    const prevIdx = (safeCurrent() - 1 + count()) % count()
    goTo(prevIdx)
  }

  const goTo = (idx: number) => {
    if (props.activeIndex === undefined) setInternal(idx)
    props.onChange?.(idx)
  }

  const containerHeight = () => {
    if (props.height === undefined) return 'auto'
    return typeof props.height === 'number' ? `${props.height}px` : props.height
  }

  return (
    <div
      class={`relative overflow-hidden group/carousel rounded-[inherit] ${props.class || ''}`}
      style={{ height: containerHeight() }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 轮播内容区域 */}
      <Show when={count() > 0}>
        <Show
          when={effectType() === 'slide'}
          fallback={
            // Fade 效果：激活项保持文档流撑开高度，其余项绝对定位叠放
            <div class="relative w-full h-full min-h-[inherit] rounded-[inherit]">
              <For keyed={false} each={memoizedItems()}>
                {(item, index) => (
                  <div
                    class={[
                      'w-full h-full transition-opacity duration-500 ease-in-out rounded-[inherit]',
                      index === safeCurrent() ? 'relative' : 'absolute inset-0'
                    ]}
                    style={{
                      opacity: index === safeCurrent() ? 1 : 0,
                      'pointer-events': index === safeCurrent() ? 'auto' : 'none',
                      'z-index': index === safeCurrent() ? 1 : 0
                    }}
                  >
                    {item().content}
                  </div>
                )}
              </For>
            </div>
          }
        >
          {/* Slide 效果：translate3d 百分比相对于轨道自身宽度（count * 100%），需除以 count() */}
          <div class="w-full h-full min-h-[inherit] overflow-hidden rounded-[inherit]">
            <div
              class="flex h-full transition-transform duration-500 ease-out rounded-[inherit]"
              style={{
                transform: `translate3d(-${(safeCurrent() * 100) / count()}%, 0, 0)`,
                width: `${count() * 100}%`
              }}
            >
              <For keyed={false} each={memoizedItems()}>
                {(item) => (
                  <div
                    class="h-full shrink-0 rounded-[inherit]"
                    style={{ width: `${100 / count()}%` }}
                  >
                    {item().content}
                  </div>
                )}
              </For>
            </div>
          </div>
        </Show>
      </Show>

      {/* 两侧切换箭头 */}
      <Show when={(props.showArrows ?? true) && count() > 1}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            prev()
          }}
          class="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[rgba(15,23,42,0.45)] hover:bg-[rgba(15,23,42,0.7)] border border-[rgba(255,255,255,0.2)] text-white flex items-center justify-center cursor-pointer transition-all duration-200 opacity-0 group-hover/carousel:opacity-100 z-10 hover:scale-105 active:scale-95"
          aria-label="Previous Slide"
        >
          <span class="i-carbon-chevron-left text-base" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            next()
          }}
          class="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[rgba(15,23,42,0.45)] hover:bg-[rgba(15,23,42,0.7)] border border-[rgba(255,255,255,0.2)] text-white flex items-center justify-center cursor-pointer transition-all duration-200 opacity-0 group-hover/carousel:opacity-100 z-10 hover:scale-105 active:scale-95"
          aria-label="Next Slide"
        >
          <span class="i-carbon-chevron-right text-base" />
        </button>
      </Show>

      {/* 底部指示点 */}
      <Show when={(props.showDots ?? true) && count() > 1}>
        <div class="absolute bottom-3 inset-x-0 flex justify-center gap-1.5 z-10">
          <For keyed={false} each={memoizedItems()}>
            {(_, index) => (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  goTo(index)
                }}
                class={[
                  'h-1.5 rounded-full transition-all duration-300 cursor-pointer border-none p-0 ring-1 ring-[rgba(255,255,255,0.7)]',
                  index === safeCurrent()
                    ? 'w-5 bg-[var(--brand)]'
                    : 'w-1.5 bg-[rgba(15,23,42,0.25)] hover:bg-[rgba(15,23,42,0.5)]'
                ]}
                aria-label={`Go to slide ${index + 1}`}
              />
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
