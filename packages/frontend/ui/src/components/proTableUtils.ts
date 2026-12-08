import { toast } from './Toast';
import { collectTableFiltersFromColumns, type ProTableFilterField } from './proTableFilterTypes';
export function exportToCSVHelper(dataSource: any[] | undefined, columns: any[]) {
  if (!dataSource || dataSource.length === 0) return
  const cols = columns.filter(c => c.key !== 'selection' && c.key !== 'actions' && c.key !== 'operations' && c.key !== 'action' && !String(c.title).includes('操作'))
  const headers = cols.map(c => typeof c.title === 'string' ? c.title : c.key).join(',')
  const rows = dataSource.map(row => {
    return cols.map(c => {
      const val = c.dataIndex ? row[c.dataIndex] : (c.getCellText ? c.getCellText(row, 0) : row[c.key])
      const str = val === null || val === undefined ? '' : String(val)
      return `"${str.replace(/"/g, '""')}"`
    }).join(',')
  })
  const csvContent = "\uFEFF" + [headers, ...rows].join('\n')
  const filename = `export_${Date.now()}.csv`

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.setAttribute("href", url)
  link.setAttribute("download", filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(url)
  toast.success('导出成功')
}

export function getEffectiveFilterFields(props: { filterFields?: ProTableFilterField[], appendFilterFields?: ProTableFilterField[], useColumnTableFilters?: boolean, columns: any[] }): ProTableFilterField[] {
  const append = props.appendFilterFields || []
  if (props.filterFields && props.filterFields.length > 0) {
    return [...props.filterFields, ...append]
  }
  const fromCols =
    props.useColumnTableFilters !== false
      ? collectTableFiltersFromColumns((props.columns || []) as Parameters<typeof collectTableFiltersFromColumns>[0])
      : []
  return [...fromCols, ...append]
}

export function checkIsInlineFilter(effectiveFields: ProTableFilterField[], filterLayout: string | undefined): boolean {
  if (effectiveFields.length === 0) return false
  if (filterLayout === 'inline') return true
  if (filterLayout === 'separate') return false
  
  // auto 模式
  if (effectiveFields.length > 3) return false
  const hasSuperComplex = effectiveFields.some(f => ['region', 'industry'].includes(f.type))
  if (hasSuperComplex) return false
  if (effectiveFields.some(f => f.type === 'date-range') && effectiveFields.length > 2) return false
  return true
}

export function getInlineFilterWeight(effectiveFields: ProTableFilterField[]): number {
  return effectiveFields.reduce((acc, f) => {
    if (f.type === 'date-range') return acc + 1.2
    if (f.type === 'industry' || f.type === 'region') return acc + 1.1
    return acc + 1
  }, 0)
}
