import { createEffect, createSignal, onSettled } from '../utils/solidCompat'

/** 表体可视高度能完整放下的数据行数。高度不够或尚未量到时返回 0。 */
export function rowsThatFit(bodyHeight: number, rowHeight = 48, headHeight = 36): number {
  if (bodyHeight < 160 || rowHeight < 20) return 0
  const n = Math.floor((bodyHeight - headHeight) / rowHeight)
  if (n < 8) return 0
  return Math.min(100, n)
}

/** 向上查找最近的垂直滚动祖先容器；找不到时返回 null（表示由 window 滚动）。 */
function findScrollParent(el: HTMLElement): HTMLElement | null {
  let cur = el.parentElement
  while (cur && cur !== document.documentElement && cur !== document.body) {
    const style = window.getComputedStyle(cur)
    const oy = style.overflowY
    if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && cur.clientHeight > 0) {
      return cur
    }
    cur = cur.parentElement
  }
  return null
}

/** 测量表格实际表头高度与真实渲染数据行的平均行高。 */
function measureTableHeights(tableWrapEl: HTMLElement, fallbackRowHeight: number) {
  const thead = tableWrapEl.querySelector('thead')
  const rawHeadH = thead ? Math.round(thead.getBoundingClientRect().height) : 0
  const headHeight = rawHeadH >= 20 ? rawHeadH : 36

  const tbody = tableWrapEl.querySelector('tbody')
  if (!tbody) {
    return { headHeight, rowHeight: fallbackRowHeight }
  }

  const trs = tbody.querySelectorAll('tr')
  let sum = 0
  let count = 0
  for (let i = 0; i < trs.length && count < 10; i++) {
    const tr = trs[i]
    // 跳过虚拟滚动占位行、空状态行及加载占位行（通常只有 1 个 colspan td）
    if (tr.children.length <= 1) continue
    const h = tr.getBoundingClientRect().height
    if (h >= 24) {
      sum += h
      count++
    }
  }

  const rowHeight = count > 0 ? Math.round(sum / count) : fallbackRowHeight
  return { headHeight, rowHeight: Math.max(24, rowHeight) }
}

/** 计算当前滚动视口下表格可用的最大高度（不随 tbody 行数增加而膨胀）。 */
function measureAvailableTableHeight(
  tableWrapEl: HTMLElement,
  paginationEl: HTMLElement | undefined,
): number {
  // KeepAliveView 隐藏态或未布局完成时直接跳过
  const rect = tableWrapEl.getBoundingClientRect()
  if (rect.width <= 0 || (tableWrapEl.offsetParent === null && window.getComputedStyle(tableWrapEl).position !== 'fixed')) {
    return 0
  }

  const scrollParent = findScrollParent(tableWrapEl)
  let viewportHeight = window.innerHeight
  let tableTop = rect.top + window.scrollY

  if (scrollParent) {
    const spRect = scrollParent.getBoundingClientRect()
    viewportHeight = Math.min(scrollParent.clientHeight, window.innerHeight)
    tableTop = rect.top - spRect.top + scrollParent.scrollTop
  }

  const paginationH = paginationEl && paginationEl.offsetHeight > 0
    ? paginationEl.offsetHeight + 16
    : 52
  const bottomReserve = paginationH + 24

  return Math.max(0, Math.round(viewportHeight - tableTop - bottomReserve))
}

/**
 * 可视区域比当前页容量更高时，把 pageSize 加大到能铺满的行数。
 * 仅依据外层滚动视口与真实渲染行高计算，避免被表格内容自身撑高触发正反馈死循环。
 */
export function useFitPageSize(opts: {
  enabled: () => boolean
  loading: () => boolean
  tableWrapRef: () => HTMLElement | undefined
  paginationRef?: () => HTMLElement | undefined
  rowHeight: () => number
  page: () => number
  pageSize: () => number
  rowCount: () => number
  total: () => number
  onPageSizeChange?: (pageSize: number) => void
}) {
  const [resizeTick, setResizeTick] = createSignal(0)
  let lastAdaptedHeight = 0
  let rafId: number | null = null

  onSettled(() => {
    let timer: ReturnType<typeof setTimeout> | null = null
    const bump = () => {
      if (timer !== null) clearTimeout(timer)
      timer = setTimeout(() => {
        setResizeTick((t) => t + 1)
      }, 150)
    }

    window.addEventListener('resize', bump, { passive: true })

    let observer: ResizeObserver | null = null
    const wrapEl = opts.tableWrapRef()
    const scrollParent = wrapEl ? findScrollParent(wrapEl) : null
    if (scrollParent && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => bump())
      observer.observe(scrollParent)
    }

    return () => {
      window.removeEventListener('resize', bump)
      observer?.disconnect()
      if (timer !== null) clearTimeout(timer)
      if (rafId !== null) cancelAnimationFrame(rafId)
    }
  })

  createEffect(
    () => ({
      enabled: opts.enabled(),
      loading: opts.loading(),
      page: opts.page(),
      size: opts.pageSize(),
      rows: opts.rowCount(),
      total: opts.total(),
      fallbackRowH: opts.rowHeight(),
      tick: resizeTick(),
    }),
    (snap) => {
      if (!snap.enabled || snap.loading || !opts.onPageSizeChange) return
      const wrapEl = opts.tableWrapRef()
      if (!wrapEl) return
      // 首屏尚未有数据时先等待首屏加载完成，用真实渲染行高校准后再决定是否扩充
      if (snap.rows === 0) return
      // 第一页数据本身不足一页，说明后端数据已全部展示，无需扩大 pageSize
      if (snap.page === 1 && snap.rows < snap.size) return
      // 当前页容量已覆盖全部总数，无需再扩充
      if (snap.total > 0 && snap.size >= snap.total) return

      if (rafId !== null) cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(() => {
        rafId = null
        if (!opts.enabled() || opts.loading()) return

        const availableH = measureAvailableTableHeight(wrapEl, opts.paginationRef?.())
        if (availableH <= 0) return

        // 在同一视口高度下已适配过（变化小于半行高度），不重复强制改写用户后续的 pageSize 选择
        if (lastAdaptedHeight > 0 && availableH <= lastAdaptedHeight + 20) return

        const { headHeight, rowHeight } = measureTableHeights(wrapEl, snap.fallbackRowH)
        const fit = rowsThatFit(availableH, rowHeight, headHeight)
        if (fit < 8) return

        lastAdaptedHeight = availableH
        if (fit <= snap.size) return

        opts.onPageSizeChange?.(fit)
      })
    },
  )
}
