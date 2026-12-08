import { createSignal, onSettled } from '../utils/solidCompat';

export function useScrollState(
  overflowX: () => string,
  overflowY: () => string,
  _overlay: () => boolean
) {
  let containerRef: HTMLDivElement | undefined
  let viewportRef: HTMLDivElement | undefined
  let contentRef: HTMLDivElement | undefined
  let trackRefY: HTMLDivElement | undefined
  let thumbRefY: HTMLDivElement | undefined
  let trackRefX: HTMLDivElement | undefined
  let thumbRefX: HTMLDivElement | undefined

  const [isTouchDevice, setIsTouchDevice] = createSignal(false)

  // ── 细粒度独立信号 ──────────────────────────────
  const [scrollTopY, setScrollTopY] = createSignal(0)
  const [scrollHeightY, setScrollHeightY] = createSignal(0)
  const [clientHeightY, setClientHeightY] = createSignal(0)
  const [scrollLeftX, setScrollLeftX] = createSignal(0)
  const [scrollWidthX, setScrollWidthX] = createSignal(0)
  const [clientWidthX, setClientWidthX] = createSignal(0)

  // 交互状态信号：沉浸式仅在真实交互中触发显示
  const [isScrollingY, setIsScrollingY] = createSignal(false)
  const [isHoveredY, setIsHoveredY] = createSignal(false)
  const [isDraggingY, setIsDraggingY] = createSignal(false)

  const [isScrollingX, setIsScrollingX] = createSignal(false)
  const [isHoveredX, setIsHoveredX] = createSignal(false)
  const [isDraggingX, setIsDraggingX] = createSignal(false)

  onSettled(() => {
    setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches)
  })

  const updateDimensions = () => {
    if (!viewportRef) return
    if (isDraggingY() || isDraggingX()) return
    setScrollTopY(viewportRef.scrollTop)
    setScrollHeightY(viewportRef.scrollHeight)
    setClientHeightY(viewportRef.clientHeight)
    setScrollLeftX(viewportRef.scrollLeft)
    setScrollWidthX(viewportRef.scrollWidth)
    setClientWidthX(viewportRef.clientWidth)
  }

  onSettled(() => {
    let rafId: number | null = typeof requestAnimationFrame !== 'undefined' ? requestAnimationFrame(() => {
      rafId = null
      updateDimensions()
    }) : null
    if (typeof ResizeObserver !== 'undefined' && viewportRef && contentRef) {
      const observer = new ResizeObserver(() => {
        if (!isDraggingY() && !isDraggingX()) updateDimensions()
      })
      observer.observe(viewportRef)
      observer.observe(contentRef)
      return () => {
        if (rafId && typeof cancelAnimationFrame !== 'undefined') cancelAnimationFrame(rafId)
        observer.disconnect()
        if (hideTimerY) clearTimeout(hideTimerY)
        if (hideTimerX) clearTimeout(hideTimerX)
      }
    }
  })

  let hideTimerY: ReturnType<typeof setTimeout> | undefined
  let hideTimerX: ReturnType<typeof setTimeout> | undefined

  const handleScroll = (_e: Event) => {
    if (!viewportRef) return
    const nextTop = viewportRef.scrollTop
    const nextLeft = viewportRef.scrollLeft

    if (nextTop !== scrollTopY()) {
      setScrollTopY(nextTop)
      if (!isDraggingY()) {
        setIsScrollingY(true)
        if (hideTimerY) clearTimeout(hideTimerY)
        hideTimerY = setTimeout(() => setIsScrollingY(false), 1200)
      }
    }

    if (nextLeft !== scrollLeftX()) {
      setScrollLeftX(nextLeft)
      if (!isDraggingX()) {
        setIsScrollingX(true)
        if (hideTimerX) clearTimeout(hideTimerX)
        hideTimerX = setTimeout(() => setIsScrollingX(false), 1200)
      }
    }
  }

  // ── Y 轴自然几何计算 ─────────────────────
  const trackHeightY = () => trackRefY?.clientHeight || (clientHeightY() - 8)
  const maxScrollTop = () => Math.max(0, scrollHeightY() - clientHeightY())
  
  const thumbHeightY = () => {
    const scrollH = scrollHeightY()
    const clientH = clientHeightY()
    const trackH = trackHeightY()
    if (scrollH <= clientH || trackH <= 0) return 0
    const naturalH = trackH * (clientH / scrollH)
    const minH = 32
    const maxH = Math.max(minH, trackH - 16)
    return Math.max(minH, Math.min(maxH, naturalH))
  }

  const maxThumbTop = () => Math.max(0, trackHeightY() - thumbHeightY())
  const thumbTop = () => {
    const maxScroll = maxScrollTop()
    if (maxScroll <= 0) return 0
    return (scrollTopY() / maxScroll) * maxThumbTop()
  }

  const showScrollbarY = () => overflowY() !== 'hidden' && (scrollHeightY() - clientHeightY() > 14)
  const scrollbarVisibleY = () => showScrollbarY() && (isScrollingY() || isHoveredY() || isDraggingY())

  // ── X 轴自然几何计算 ─────────────────────
  const trackWidthX = () => trackRefX?.clientWidth || (clientWidthX() - 8)
  const maxScrollLeft = () => Math.max(0, scrollWidthX() - clientWidthX())

  const thumbWidthX = () => {
    const scrollW = scrollWidthX()
    const clientW = clientWidthX()
    const trackW = trackWidthX()
    if (scrollW <= clientW || trackW <= 0) return 0
    const naturalW = trackW * (clientW / scrollW)
    const minW = 32
    const maxW = Math.max(minW, trackW - 16)
    return Math.max(minW, Math.min(maxW, naturalW))
  }

  const maxThumbLeft = () => Math.max(0, trackWidthX() - thumbWidthX())
  const thumbLeft = () => {
    const maxScroll = maxScrollLeft()
    if (maxScroll <= 0) return 0
    return (scrollLeftX() / maxScroll) * maxThumbLeft()
  }

  const showScrollbarX = () => overflowX() !== 'hidden' && (scrollWidthX() - clientWidthX() > 14)
  const scrollbarVisibleX = () => showScrollbarX() && (isScrollingX() || isHoveredX() || isDraggingX())

  // ── 统一高性能拖拽控制器 ──────────────────────────────────
  const startDragController = (isAxisY: boolean, e: MouseEvent) => {
    if (!viewportRef) return
    e.preventDefault()
    e.stopPropagation()

    updateDimensions()
    if (isAxisY) setIsDraggingY(true)
    else setIsDraggingX(true)
    document.body.style.userSelect = 'none'

    const startPos = isAxisY ? e.clientY : e.clientX
    const startScroll = isAxisY ? viewportRef.scrollTop : viewportRef.scrollLeft
    const maxScroll = isAxisY
      ? viewportRef.scrollHeight - viewportRef.clientHeight
      : viewportRef.scrollWidth - viewportRef.clientWidth
    const currentTrackLen = isAxisY ? trackHeightY() : trackWidthX()
    const currentThumbLen = isAxisY ? thumbHeightY() : thumbWidthX()
    const maxThumbMove = currentTrackLen - currentThumbLen
    const dragRatio = maxThumbMove > 0 ? maxScroll / maxThumbMove : 1

    let rafId: number | null = null
    let pendingPos: number | null = null

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = (isAxisY ? moveEvent.clientY : moveEvent.clientX) - startPos
      pendingPos = Math.max(0, Math.min(maxScroll, startScroll + delta * dragRatio))
      if (rafId !== null) return
      rafId = requestAnimationFrame(() => {
        rafId = null
        if (!viewportRef || pendingPos === null) return
        const targetPos = pendingPos
        pendingPos = null
        if (isAxisY) {
          viewportRef.scrollTop = targetPos
          setScrollTopY(targetPos)
        } else {
          viewportRef.scrollLeft = targetPos
          setScrollLeftX(targetPos)
        }
      })
    }

    const handleMouseUp = () => {
      if (isAxisY) setIsDraggingY(false)
      else setIsDraggingX(false)
      document.body.style.userSelect = ''
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null }
      document.removeEventListener('mousemove', handleMouseMove)
      document.removeEventListener('mouseup', handleMouseUp)
      updateDimensions()
    }

    document.addEventListener('mousemove', handleMouseMove)
    document.addEventListener('mouseup', handleMouseUp)
  }

  const handleTrackClickY = (e: MouseEvent) => {
    if (!viewportRef || !trackRefY || e.target === thumbRefY) return
    e.preventDefault()
    const rect = trackRefY.getBoundingClientRect()
    const clickY = e.clientY - rect.top
    const targetThumbTop = clickY - thumbHeightY() / 2
    const ratio = maxThumbTop() > 0 ? Math.max(0, Math.min(1, targetThumbTop / maxThumbTop())) : 0
    viewportRef.scrollTo({ top: ratio * maxScrollTop(), behavior: 'smooth' })
  }

  const handleTrackClickX = (e: MouseEvent) => {
    if (!viewportRef || !trackRefX || e.target === thumbRefX) return
    e.preventDefault()
    const rect = trackRefX.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const targetThumbLeft = clickX - thumbWidthX() / 2
    const ratio = maxThumbLeft() > 0 ? Math.max(0, Math.min(1, targetThumbLeft / maxThumbLeft())) : 0
    viewportRef.scrollTo({ left: ratio * maxScrollLeft(), behavior: 'smooth' })
  }

  return {
    refs: {
      setContainerRef: (el: HTMLDivElement) => { containerRef = el },
      setViewportRef: (el: HTMLDivElement) => { viewportRef = el },
      setContentRef: (el: HTMLDivElement) => { contentRef = el },
      setTrackRefY: (el: HTMLDivElement) => { trackRefY = el },
      setThumbRefY: (el: HTMLDivElement) => { thumbRefY = el },
      setTrackRefX: (el: HTMLDivElement) => { trackRefX = el },
      setThumbRefX: (el: HTMLDivElement) => { thumbRefX = el },
    },
    states: {
      isTouchDevice,
      isDraggingY,
      isDraggingX,
      setIsHoveredY,
      setIsHoveredX,
    },
    computes: {
      thumbHeightY,
      thumbTop,
      showScrollbarY,
      scrollbarVisibleY,
      thumbWidthX,
      thumbLeft,
      showScrollbarX,
      scrollbarVisibleX,
    },
    handlers: {
      handleScroll,
      handleMouseDownY: (e: MouseEvent) => startDragController(true, e),
      handleMouseDownX: (e: MouseEvent) => startDragController(false, e),
      handleTrackClickY,
      handleTrackClickX,
    }
  }
}
