import { type JSX, onSettled, For, onCleanup, createSignal, createMemo } from '../utils/solidCompat';
/**
 * VirtualList -- 虚拟滚动列表零件
 *
 * 仅渲染可视区域内的列表项, 支持万级数据流畅展示。
 * 用途: 邮件列表 (可能有数万封邮件)。
 */

export interface VirtualListProps<T> {
  /** 数据列表 */
  items: T[]
  /** 每一项的固定高度 (像素) */
  itemHeight: number
  /** 渲染每一项的函数 */
  renderItem: (item: T, index: number) => JSX.Element
  /** 可视区域上下各多渲染的缓冲行数 */
  overscan?: number
  /** 组件高度 (默认 100%) */
  height?: string
  /** 自定义类名 */
  class?: string
  /** 列表为空时的内容 */
  emptyContent?: JSX.Element
  /** 点击项回调 */
  onItemClick?: (item: T, index: number) => void
  /** 选中项索引 */
  selectedIndex?: number
}

export function VirtualList<T>(props: VirtualListProps<T>) {
  const overscan = () => props.overscan ?? 5

  const [scrollTop, setScrollTop] = createSignal(0)
  const [containerHeight, setContainerHeight] = createSignal(0)

  let containerRef: HTMLDivElement | undefined

  onSettled(() => {
    if (containerRef) {
      queueMicrotask(() => setContainerHeight(containerRef!.clientHeight))
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          queueMicrotask(() => setContainerHeight(entry.contentRect.height))
        }
      })
      observer.observe(containerRef)
      return () => observer.disconnect()
    }
  })

  // 计算可视范围
  const totalHeight = createMemo(() => props.items.length * props.itemHeight)

  const visibleRange = createMemo(() => {
    const top = scrollTop()
    const height = containerHeight()
    const startIndex = Math.max(0, Math.floor(top / props.itemHeight) - overscan())
    const endIndex = Math.min(
      props.items.length,
      Math.ceil((top + height) / props.itemHeight) + overscan()
    )
    return { startIndex, endIndex }
  })

  const indices = createMemo(() => {
    const { startIndex, endIndex } = visibleRange()
    return Array.from({ length: endIndex - startIndex }, (_, i) => startIndex + i)
  })

  let scrollRafId: number | null = null;
  const handleScroll = (e: Event) => {
    if (scrollRafId !== null) return;
    scrollRafId = requestAnimationFrame(() => {
      scrollRafId = null;
      setScrollTop((e.target as HTMLElement).scrollTop);
    });
  };

  onCleanup(() => {
    if (scrollRafId !== null) {
      cancelAnimationFrame(scrollRafId);
    }
  });

  return (
    <div
      ref={containerRef}
      class={`xm-virtual-list ${props.class ?? ''}`}
      onScroll={handleScroll}
      style={{
        height: props.height ?? '100%',
        overflow: 'auto',
        position: 'relative',
      }}
    >
      {props.items.length === 0 ? (
        <div class="xm-virtual-list-empty" style={{
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'center',
          height: '100%',
          color: 'var(--text-muted, #8E8EA0)',
        }}>
          {props.emptyContent ?? '暂无数据'}
        </div>
      ) : (
        <div
          class="xm-virtual-list-spacer"
          style={{
            height: `${totalHeight()}px`,
            position: 'relative',
          }}
        >
          <For keyed={false} each={indices()}>
            {(indexAccessor) => (
              <div
                class={`xm-virtual-list-item ${
                  props.selectedIndex === indexAccessor() ? 'xm-virtual-list-item--selected' : ''
                }`}
                style={{
                  position: 'absolute',
                  top: `${indexAccessor() * props.itemHeight}px`,
                  left: '0',
                  right: '0',
                  height: `${props.itemHeight}px`,
                  cursor: props.onItemClick ? 'pointer' : 'default',
                  background: props.selectedIndex === indexAccessor()
                    ? 'var(--product-brand-primary-bg, rgba(108,99,255,0.08))'
                    : 'transparent',
                }}
                onClick={() => props.onItemClick?.(props.items[indexAccessor()], indexAccessor())}
              >
                {props.renderItem(props.items[indexAccessor()], indexAccessor())}
              </div>
            )}
          </For>
        </div>
      )}
    </div>
  )
}
