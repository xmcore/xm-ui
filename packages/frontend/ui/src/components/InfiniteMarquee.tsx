import { onCleanup, createSignal, createEffect, For, JSX, createTrackedEffect } from '../utils/solidCompat';
export interface InfiniteMarqueeProps<T> {
  items: T[]
  renderItem: (item: T, index: number) => JSX.Element
  speed?: number
  paused?: boolean
  class?: string
  gap?: string // e.g., 'gap-8'
}

export function InfiniteMarquee<T>(props: InfiniteMarqueeProps<T>) {
  let containerRef!: HTMLDivElement
  let originalTrackRef!: HTMLDivElement

  const [isDown, setIsDown] = createSignal(false)
  let startX = 0
  let scrollLeft = 0

  const handlePointerDown = (e: PointerEvent) => {
    setIsDown(true)
    startX = e.pageX - containerRef.offsetLeft
    scrollLeft = containerRef.scrollLeft
    containerRef.setPointerCapture(e.pointerId)
  }

  const handlePointerLeave = (e: PointerEvent) => {
    if (!isDown()) {
      delete (e.currentTarget as HTMLElement).dataset.hoverPaused
    }
  }

  const handlePointerUp = (e: PointerEvent) => {
    setIsDown(false)
    if (containerRef.hasPointerCapture(e.pointerId)) {
      containerRef.releasePointerCapture(e.pointerId)
    }
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDown()) return
    e.preventDefault()
    const x = e.pageX - containerRef.offsetLeft
    const walk = (x - startX) * 1.5 // scroll-fast multiplier
    containerRef.scrollLeft = scrollLeft - walk
  }

  // 保证容器哪怕内容极少，也能通过复制填满足够长度从而触发 Native 滚动。
  // 为了不依赖 DOM 重排和宽泛的滚动视图，按应用卡片大约宽度计算。至少保证能填满 300vw 的极致巨屏需求。
  const copies = () => {
    const len = props.items.length
    if (len === 0) return 0
    return Math.ceil(30 / len) + 1
  }

  createTrackedEffect(() => {
    if (!props.items.length) return
    let reqId: number
    const el = containerRef
    const speed = props.speed || 1

    const tick = () => {
      if (!props.paused && el.dataset.hoverPaused !== 'true') {
        el.scrollLeft += speed
        // 检测是否滚动完了一组
        if (originalTrackRef && el.scrollLeft >= originalTrackRef.offsetWidth) {
          el.scrollLeft -= originalTrackRef.offsetWidth
        }
      }
      reqId = requestAnimationFrame(tick)
    }
    
    reqId = requestAnimationFrame(tick)
    onCleanup(() => cancelAnimationFrame(reqId))
  })

  return (
    <div
      ref={containerRef}
      class={`flex overflow-hidden no-scrollbar w-full select-none ${props.class || ''}`}
      style={{ 
        'scroll-behavior': props.paused && !isDown() ? 'smooth' : 'auto',
        'cursor': isDown() ? 'grabbing' : 'grab'
      }}
      onMouseEnter={(e) => (e.currentTarget.dataset.hoverPaused = 'true')}
      onPointerLeave={handlePointerLeave}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerMove={handlePointerMove}
      onPointerCancel={handlePointerUp}
    >
      {/* 由于原生滚动的稳定性，我们用最简单的多组拼接 */}
      <For each={Array(copies()).fill(0)} keyed={false}>
        {(_, idx) => (
          <div
            ref={(el) => { if (idx === 0) originalTrackRef = el }}
            class={`flex shrink-0 ${props.gap || 'gap-8'}`}
            style={ !props.gap ? { "padding-right": "2rem" } : {} }
          >
            <For keyed={false} each={props.items}>{(item, i) => props.renderItem(item, i)}</For>
          </div>
        )}
      </For>
    </div>
  )
}
