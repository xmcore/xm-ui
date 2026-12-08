import { createSignal, createMemo, type Accessor } from '../utils/solidCompat'

export interface ClientPaginationOptions {
  /** 默认每页条数，默认为 10 */
  defaultPageSize?: number
}

export interface ClientPaginationResult<T> {
  page: Accessor<number>
  /** 兼容别名：等同于 page */
  currentPage: Accessor<number>
  pageSize: Accessor<number>
  total: Accessor<number>
  pagedData: Accessor<T[]>
  /** 兼容别名：等同于 pagedData */
  paginatedData: Accessor<T[]>
  setPage: (page: number) => void
  /** 兼容别名：等同于 setPage */
  setCurrentPage: (page: number) => void
  setPageSize: (size: number) => void
  resetPage: () => void
}

/**
 * 客户端标准分页 Hook (useClientPagination)
 * 接收响应式数据源 Accessor，自动处理页码边界、切片和换页逻辑，
 * 开箱即用对齐 ProTable 分页契约。
 */
export function useClientPagination<T>(
  list: Accessor<T[] | undefined | null>,
  options: ClientPaginationOptions = {}
): ClientPaginationResult<T> {
  const [page, setPage] = createSignal(1)
  const [pageSize, setPageSize] = createSignal(options.defaultPageSize ?? 10)

  const safeList = createMemo<T[]>(() => list() || [])
  const total = createMemo(() => safeList().length)

  // 当总数改变导致当前页超出范围时，自动安全回退到最大页
  const maxPage = createMemo(() => Math.max(1, Math.ceil(total() / pageSize())))
  const safePage = createMemo(() => {
    const p = page()
    const max = maxPage()
    return p > max ? max : p < 1 ? 1 : p
  })

  const pagedData = createMemo(() => {
    const arr = safeList()
    const start = (safePage() - 1) * pageSize()
    return arr.slice(start, start + pageSize())
  })

  const resetPage = () => setPage(1)

  return {
    page: safePage,
    currentPage: safePage,
    pageSize,
    total,
    pagedData,
    paginatedData: pagedData,
    setPage,
    setCurrentPage: setPage,
    setPageSize: (size: number) => {
      setPageSize(size)
      setPage(1)
    },
    resetPage,
  }
}
