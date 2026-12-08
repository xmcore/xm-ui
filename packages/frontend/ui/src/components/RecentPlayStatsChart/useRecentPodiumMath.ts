import { onCleanup, onSettled, createSignal, createMemo } from '../../utils/solidCompat';
export function useRecentPodiumMath(props: {
  sortedItems: () => any[]
  itemWidth: number
  itemGap: number
}) {
  let scrollContainerRef: HTMLDivElement | undefined
  const discRefs: (HTMLDivElement | null)[] = []
  const [containerWidth, setContainerWidth] = createSignal(280)
  const [scrollLeft, setScrollLeft] = createSignal(0)
  const [domReady, setDomReady] = createSignal(false)
  const [layoutTick, setLayoutTick] = createSignal(0)

  let isDragging = false
  let isUnmounted = false
  let startX = 0
  let startScrollLeft = 0
  let moveHistory: { x: number; time: number }[] = []
  let animFrameId: number | null = null
  let targetScrollLeft = 0

  const paddingVal = () => Math.max(0, (containerWidth() - props.itemWidth) / 2)

    onSettled(() => {
    let observer: ResizeObserver | null = null
    if (scrollContainerRef && typeof ResizeObserver !== 'undefined') {
      const rect = scrollContainerRef.getBoundingClientRect()
      if (rect.width > 0) setContainerWidth(rect.width)

      observer = new ResizeObserver((entries) => {
        if (isUnmounted) return
        for (const entry of entries) {
          if (entry.contentRect.width > 0) {
            setContainerWidth(entry.contentRect.width)
            setLayoutTick((t) => t + 1)
          }
        }
      })
      observer.observe(scrollContainerRef)
    }

    // 强刷新 DOM 初始化曲线节点与位置
    requestAnimationFrame(() => {
      if (isUnmounted) return
      setLayoutTick((t) => t + 1)
      requestAnimationFrame(() => {
        if (isUnmounted) return
        setDomReady(true)
        setScrollLeft((s) => s + 0.0001)
        setLayoutTick((t) => t + 1)
      })
    })

    // 异步定时器多阶段刷新，彻底解决组件首次加载/切页动画时 DOM 测量不准导致的错位问题
    const timer1 = setTimeout(() => { if (!isUnmounted) setLayoutTick((t) => t + 1) }, 50)
    const timer2 = setTimeout(() => { if (!isUnmounted) setLayoutTick((t) => t + 1) }, 150)
    const timer3 = setTimeout(() => { if (!isUnmounted) setLayoutTick((t) => t + 1) }, 300)
    const timer4 = setTimeout(() => { if (!isUnmounted) setLayoutTick((t) => t + 1) }, 600)

    let mountTicks = 0
    const loop = () => {
      if (isUnmounted) return
      if (scrollContainerRef && !isDragging) {
        const cur = scrollContainerRef.scrollLeft
        const dist = targetScrollLeft - cur
        if (Math.abs(dist) > 0.5) {
          scrollContainerRef.scrollLeft = cur + dist * 0.12
          setScrollLeft(scrollContainerRef.scrollLeft)
        }
      }
      // 挂载前 60 帧持续触发 layoutTick，保证组件切页过渡动画期间激光曲线始终与唱片零延迟对齐
      if (mountTicks < 60) {
        mountTicks++
        setLayoutTick((t) => t + 1)
      }
      if (!isUnmounted) {
        animFrameId = requestAnimationFrame(loop)
      }
    }
    animFrameId = requestAnimationFrame(loop)

        return () => {
      if (observer) {
        observer.disconnect()
      }
      isUnmounted = true
      clearTimeout(timer1)
      clearTimeout(timer2)
      clearTimeout(timer3)
      clearTimeout(timer4)
      if (animFrameId) cancelAnimationFrame(animFrameId)
    }
  })

  const handlePointerDown = (e: PointerEvent) => {
    isDragging = true
    startX = e.clientX
    if (scrollContainerRef) {
      startScrollLeft = scrollContainerRef.scrollLeft
      targetScrollLeft = startScrollLeft
    }
    moveHistory = [{ x: e.clientX, time: performance.now() }]
    if (e.button === 0) {
      e.preventDefault()
    }
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDragging || !scrollContainerRef) return
    const now = performance.now()
    const dx = startX - e.clientX
    targetScrollLeft = startScrollLeft + dx
    scrollContainerRef.scrollLeft = targetScrollLeft
    setScrollLeft(targetScrollLeft)

    moveHistory.push({ x: e.clientX, time: now })
    while (moveHistory.length > 0 && now - moveHistory[0].time > 100) moveHistory.shift()
  }

  const handlePointerUp = () => {
    if (!isDragging || !scrollContainerRef) return
    isDragging = false
    const now = performance.now()
    while (moveHistory.length > 0 && now - moveHistory[0].time > 80) moveHistory.shift()

    if (moveHistory.length >= 2) {
      const first = moveHistory[0]
      const last = moveHistory[moveHistory.length - 1]
      const dt = last.time - first.time
      if (dt > 8 && now - last.time < 80) {
        const vx = (first.x - last.x) / dt
        if (Math.abs(vx) > 0.1) {
          targetScrollLeft = scrollContainerRef.scrollLeft + vx * 380
        }
      }
    }
  }

  const handleWheel = (e: WheelEvent) => {
    if (!scrollContainerRef) return
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    targetScrollLeft = scrollContainerRef.scrollLeft + delta * 1.8
  }

  const getItemScale = (index: number) => {
    const cw = containerWidth()
    if (cw <= 0) return index === 0 ? 1.25 : 0.65
    const itemCenter = paddingVal() + index * (props.itemWidth + props.itemGap) + props.itemWidth / 2
    const distance = Math.abs(itemCenter - (scrollLeft() + cw / 2))
    const maxDist = Math.max(1, cw / 2.2)
    const factor = Math.max(0, 1 - distance / maxDist)
    return 0.65 + Math.pow(factor, 1.8) * 0.6
  }

  const activeIndex = createMemo(() => {
    const list = props.sortedItems()
    if (list.length === 0) return 0
    const pad = paddingVal()
    const viewportCenter = scrollLeft() + containerWidth() / 2
    let minDistance = Infinity,
      activeIdx = 0
    list.forEach((_, index) => {
      const distance = Math.abs(pad + index * (props.itemWidth + props.itemGap) + props.itemWidth / 2 - viewportCenter)
      if (distance < minDistance) {
        minDistance = distance
        activeIdx = index
      }
    })
    return activeIdx
  })

  const svgPath = createMemo(() => {
    const list = props.sortedItems()
    if (list.length === 0) return ''
    const sLeft = scrollLeft()
    const pad = paddingVal()
    const container = scrollContainerRef
    domReady()
    layoutTick() // 订阅布局刷新信号，确保 DOM 节点挂载与度量更新时自动重算路径

    const points = list.map((_, index) => {
      const scale = getItemScale(index)
      const discRef = discRefs[index]
      if (discRef && container) {
        const discRect = discRef.getBoundingClientRect()
        const containerRect = container.getBoundingClientRect()
        if (discRect.width > 0 && containerRect.width > 0) {
          const cx = discRect.left - containerRect.left + sLeft + discRect.width / 2
          const cy = discRect.top - containerRect.top + discRect.height / 2
          return { cx, cy, r: discRect.width / 2 + 5 }
        }
      }
      // 精准数学兜底计算
      return { cx: pad + index * (props.itemWidth + props.itemGap) + props.itemWidth / 2, cy: 50, r: 27 * scale + 5 }
    })

    let d = `M 0,${points[0].cy.toFixed(1)} L ${(points[0].cx - points[0].r).toFixed(1)},${points[0].cy.toFixed(1)} `
    for (let i = 0; i < points.length; i++) {
      const curr = points[i]
      const r = curr.r.toFixed(1)
      const cy = curr.cy.toFixed(1)
      d += `A ${r} ${r} 0 0 0 ${(curr.cx + curr.r).toFixed(1)},${cy} `
      if (i < points.length - 1) {
        const next = points[i + 1]
        const dx = next.cx - next.r - (curr.cx + curr.r)
        const dy = next.cy - curr.cy
        const cp1x = (curr.cx + curr.r + dx * 0.45).toFixed(1)
        const cp1y = (curr.cy + dy * 0.15).toFixed(1)
        const cp2x = (next.cx - next.r - dx * 0.45).toFixed(1)
        const cp2y = (next.cy - dy * 0.15).toFixed(1)
        d += `C ${cp1x},${cp1y} ${cp2x},${cp2y} ${(next.cx - next.r).toFixed(1)},${next.cy.toFixed(1)} `
      }
    }
    const last = points[points.length - 1]
    const totalW = (pad * 2 + list.length * props.itemWidth + (list.length - 1) * props.itemGap).toFixed(1)
    return d + `L ${totalW},${last.cy.toFixed(1)}`
  })

  const totalWidth = () => {
    const list = props.sortedItems()
    if (list.length === 0) return 0
    return paddingVal() * 2 + list.length * props.itemWidth + (list.length - 1) * props.itemGap
  }

  return {
    setScrollContainerRef: (el: HTMLDivElement) => {
      scrollContainerRef = el
      if (el) setLayoutTick((t) => t + 1)
    },
    setDiscRef: (el: HTMLDivElement | null, index: number) => {
      discRefs[index] = el
      if (el) setLayoutTick((t) => t + 1)
    },
    containerWidth,
    paddingVal,
    scrollLeft,
    setScrollLeft,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleWheel,
    getItemScale,
    activeIndex,
    svgPath,
    totalWidth,
  }
}
