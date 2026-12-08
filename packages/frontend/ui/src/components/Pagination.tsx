import { createMemo, For, createSignal } from '../utils/solidCompat';
import { Select } from './Select';
/**
 * Pagination — 分页器
 */

export interface PaginationProps {
  current?: number
  page?: number
  total: number
  pageSize?: number
  pageSizeOptions?: number[]
  onChange?: (page: number) => void
  onPageChange?: (page: number) => void
  onPageSizeChange?: (pageSize: number) => void
  class?: string
}

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 15, 20, 25, 30, 50, 100]

export function Pagination(props: PaginationProps) {

  const [internalPageSize, setInternalPageSize] = createSignal(10)

  const current = () => props.current ?? props.page ?? 1
  const pageSize = () => {
    const raw = typeof props.pageSize === 'function' ? (props.pageSize as any)() : props.pageSize
    const n = Number(raw)
    return !Number.isNaN(n) && n > 0 ? n : (internalPageSize() || 10)
  }
  const sizeOptions = createMemo(() => {
    const list = props.pageSizeOptions || DEFAULT_PAGE_SIZE_OPTIONS;
    const cur = pageSize();
    const set = new Set(list);
    if (cur && !set.has(cur)) {
      set.add(cur);
    }
    return Array.from(set).sort((a, b) => a - b).map(n => ({
      value: String(n),
      label: `${n} 条/页`
    }));
  });

  const totalPages = createMemo(() => {
    const ps = pageSize()
    const tot = Math.max(0, Number(props.total) || 0)
    const t = Math.ceil(tot / ps)
    return Number.isNaN(t) || t < 1 ? 1 : t
  })

  const pages = createMemo(() => {
    const t = totalPages(), c = current()
    const arr: (number | '...')[] = []
    if (t <= 7) { for (let i = 1; i <= t; i++) arr.push(i) }
    else if (c <= 4) arr.push(1, 2, 3, 4, 5, '...', t)
    else if (c >= t - 3) arr.push(1, '...', t - 4, t - 3, t - 2, t - 1, t)
    else arr.push(1, '...', c - 1, c, c + 1, '...', t)
    return arr
  })

  const handleChange = (p: number) => {
    props.onChange?.(p)
    props.onPageChange?.(p)
  }

  const go = (p: number | '...') => {
    if (typeof p !== 'number') return
    if (p >= 1 && p <= totalPages() && p !== current()) {
      handleChange(p)
    }
  }

  const handlePageSizeChange = (val: string) => {
    const nextSize = Number(val)
    setInternalPageSize(nextSize)
    props.onPageSizeChange?.(nextSize)
    // 改变 pageSize 时，如果当前页码超过了新总页数或者不在第1页，安全回退到第 1 页
    const newTotalPages = Math.ceil((props.total || 0) / nextSize)
    if (current() > newTotalPages || current() !== 1) {
      handleChange(1)
    }
  }

  const btnBase = "min-w-[32px] px-2 h-8 rounded-lg flex-shrink-0 xm-center font-500 transition-colors border"

  return (
    <div class={`flex items-center w-full sm:w-auto ${props.class || ''}`}>
      {/* 🌟 移动端紧凑型分页模式 (< 640px) */}
      <div class="flex sm:hidden items-center justify-between w-full gap-2 py-1 select-none">
        <span class="text-xs text-[var(--text-muted)] whitespace-nowrap">
          共 {props.total} 条
        </span>
        <div class="flex items-center gap-1.5">
          <button
            type="button"
            disabled={current() <= 1}
            onClick={() => go(current() - 1)}
            class={`${btnBase} !h-7 !min-w-[28px] !px-1.5 border-[var(--border,#e5e7eb)] bg-[var(--bg-card,#fff)] text-[var(--text-secondary)] hover:border-[var(--product-brand,var(--brand,#3d73f5))] hover:text-[var(--product-brand,var(--brand,#3d73f5))] disabled:opacity-30 disabled:cursor-not-allowed`}
          >
            <span class="i-carbon-chevron-left text-base" />
          </button>

          <span class="text-xs font-semibold px-2 text-[var(--text-primary)] whitespace-nowrap">
            {current()} / {totalPages()}
          </span>

          <button
            type="button"
            disabled={current() >= totalPages()}
            onClick={() => go(current() + 1)}
            class={`${btnBase} !h-7 !min-w-[28px] !px-1.5 border-[var(--border,#e5e7eb)] bg-[var(--bg-card,#fff)] text-[var(--text-secondary)] hover:border-[var(--product-brand,var(--brand,#3d73f5))] hover:text-[var(--product-brand,var(--brand,#3d73f5))] disabled:opacity-30 disabled:cursor-not-allowed`}
          >
            <span class="i-carbon-chevron-right text-base" />
          </button>
        </div>
      </div>

      {/* 🌟 桌面端完整分页模式 (>= 640px) */}
      <div class="hidden sm:flex items-center gap-3">
        <div class="flex items-center gap-1.5">
          <button type="button" disabled={current() <= 1} onClick={() => go(current() - 1)}
            class={`${btnBase} border-[var(--border,#e5e7eb)] bg-[var(--bg-card,#fff)] text-[var(--text-secondary)] hover:border-[var(--product-brand,var(--brand,#3d73f5))] hover:text-[var(--product-brand,var(--brand,#3d73f5))] disabled:opacity-30 disabled:cursor-not-allowed`}
          >
            <span class="i-carbon-chevron-left text-lg" />
          </button>

          <For keyed={false} each={pages()}>
            {(p) => {
              const isNum = typeof p() === 'number'
              const length = isNum ? String(p()).length : 0
              const fontSizeClass = isNum 
                ? (length > 4 ? 'text-[10px]' : length > 2 ? 'text-xs' : 'text-sm')
                : 'text-sm'
                
              return (
                <button type="button" disabled={p() === '...'} onClick={() => go(p())}
                  class={`${btnBase} ${fontSizeClass} ${p() === '...'
                    ? 'border-transparent text-[var(--text-muted)] cursor-default'
                    : p() === current()
                      ? 'border-[var(--product-brand,var(--brand,#3d73f5))] bg-[var(--brand-10,rgba(61,115,245,0.08))] text-[var(--product-brand,var(--brand,#3d73f5))] font-bold shadow-xs'
                      : 'border-[var(--border,#e5e7eb)] bg-[var(--bg-card,#fff)] text-[var(--text-secondary)] hover:border-[var(--product-brand,var(--brand,#3d73f5))] hover:text-[var(--product-brand,var(--brand,#3d73f5))]'
                  }`}
                >
                  {p() === '...' ? <span class="text-xs opacity-50 tracking-tighter">...</span> : p}
                </button>
              )
            }}
          </For>

          <button type="button" disabled={current() >= totalPages()} onClick={() => go(current() + 1)}
            class={`${btnBase} border-[var(--border,#e5e7eb)] bg-[var(--bg-card,#fff)] text-[var(--text-secondary)] hover:border-[var(--product-brand,var(--brand,#3d73f5))] hover:text-[var(--product-brand,var(--brand,#3d73f5))] disabled:opacity-30 disabled:cursor-not-allowed`}
          >
            <span class="i-carbon-chevron-right text-lg" />
          </button>
        </div>

        <div class="flex items-center gap-2">
          <Select
            class="!w-[108px]"
            triggerClass="!h-8 !rounded-lg !text-xs !px-2.5"
            options={sizeOptions()}
            value={String(pageSize())}
            onChange={handlePageSizeChange}
            size="sm"
            searchable={false}
            clearable={false}
          />
          <span class="text-xs text-[var(--text-muted)] whitespace-nowrap">
            共 {props.total} 条
          </span>
        </div>
      </div>
    </div>
  )
}
