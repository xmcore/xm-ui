import { createSignal, createMemo, onSettled } from '../../utils/solidCompat';
interface VirtualScrollOptions {
  virtual?: boolean | (() => boolean | undefined)
  rowHeight: number | (() => number)
  totalItems: () => number
  /** 表体可视高度变化（含表头），供分页按可视行数铺满 */
  onBodyHeight?: (height: number) => void
}

export function useVirtualScroll(options: VirtualScrollOptions) {
  let scrollContainerRef: HTMLDivElement | undefined
  const [scrollTop, setScrollTop] = createSignal(0)
  const [containerHeight, setContainerHeight] = createSignal(400)
  const [containerWidth, setContainerWidth] = createSignal<number>(0)
  let scrollFrameId: number | null = null

  const updateDimensions = (el: HTMLDivElement) => {
    const h = el.clientHeight
    const w = el.clientWidth
    if (h > 0 && Math.abs(h - containerHeight()) > 2) {
      const next = Math.round(h)
      setContainerHeight(next)
      options.onBodyHeight?.(next)
    }
    if (w > 0 && Math.abs(w - containerWidth()) > 2) {
      setContainerWidth(Math.round(w))
    }
  }

  onSettled(() => {
    if (scrollContainerRef) {
      updateDimensions(scrollContainerRef)
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const h = Math.round(entry.contentRect.height)
          const w = Math.round(entry.contentRect.width)
          if (h > 0 && Math.abs(h - containerHeight()) > 2) {
            queueMicrotask(() => {
              setContainerHeight(h)
              options.onBodyHeight?.(h)
            })
          }
          if (w > 0 && Math.abs(w - containerWidth()) > 2) {
            queueMicrotask(() => setContainerWidth(w))
          }
        }
      })
      observer.observe(scrollContainerRef)
      return () => {
        observer.disconnect()
        if (scrollFrameId !== null) cancelAnimationFrame(scrollFrameId)
      }
    }
  })

  const handleScroll = () => {
    if (isVirtual() && scrollContainerRef) {
      if (scrollFrameId !== null) {
        cancelAnimationFrame(scrollFrameId)
      }
      scrollFrameId = requestAnimationFrame(() => {
        if (scrollContainerRef) {
          setScrollTop(scrollContainerRef.scrollTop)
        }
      })
    }
  }

  const isVirtual = () => {
    const v = typeof options.virtual === 'function' ? options.virtual() : options.virtual
    if (v === false) return false
    if (v === true) return true
    return options.totalItems() > 80
  }

  const visibleRange = createMemo(() => {
    if (!isVirtual()) {
      return { startIndex: 0, endIndex: options.totalItems() }
    }
    const offset = scrollTop()
    const height = containerHeight()
    const rHeight = typeof options.rowHeight === 'function' ? options.rowHeight() : options.rowHeight
    const total = options.totalItems()

    let startIndex = Math.floor(offset / rHeight) - 3
    if (startIndex < 0) startIndex = 0

    let endIndex = Math.ceil((offset + height) / rHeight) + 3
    if (endIndex > total) endIndex = total

    return { startIndex, endIndex }
  }, {
    equals: (prev, next) => prev?.startIndex === next?.startIndex && prev?.endIndex === next?.endIndex
  })

  return {
    setScrollContainerRef: (el: HTMLDivElement | undefined) => {
      scrollContainerRef = el
      if (el) {
        updateDimensions(el)
      }
    },
    handleScroll,
    isVirtual,
    visibleRange,
    containerWidth,
    containerHeight,
  }
}
