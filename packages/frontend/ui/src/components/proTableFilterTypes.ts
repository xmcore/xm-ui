import type { SelectOption } from './Select';
/**
 * ProTable 工具栏内筛选项（与 ProFilter 的筛选语义对齐，但专用于与 keyword 行同卡片的紧凑布局）
 */
export type ProTableFilterType = 'select' | 'date-range' | 'input' | 'industry' | 'region' | 'product' | 'user'

export interface ProTableFilterField {
  type: ProTableFilterType
  /** 与接口参数对应的 key；date-range 时也可配合 startKey/endKey */
  key: string
  label?: string
  placeholder?: string
  options?: SelectOption[] | (() => SelectOption[])
  prefixIcon?: string
  /**
   * 动态选项（在组件内 onMount/响应变化时拉取，结果合并进本地 options 展示）
   * 与 options 二选一；若都提供，以 loadOptions 结果为准
   */
  loadOptions?: (query?: string) => Promise<SelectOption[]>
  startKey?: string
  endKey?: string
  /** 行政区划选择深度 (1-5) */
  maxLevel?: number
  /** 是否发射完整的区域名称路径 (例如：山西省太原市) 而不是地区代码，用于基于文本的地址搜索 */
  emitFullName?: boolean
  /** 行政区划：是否在每一级选择时都触发 onChange */
  changeOnSelect?: boolean
}

/**
 * XmFieldType → ProTableFilterType 映射表
 * - text / number → input（关键词模糊匹配）
 * - select → select（下拉精确筛选）
 * - date → date-range（日期范围）
 * - region → region
 * - industry → industry
 * - switch / textarea → 不适合做筛选，返回 null
 */
function formTypeToFilterType(formType: string): ProTableFilterType | null {
  switch (formType) {
    case 'text':
    case 'number':
      return 'input'
    case 'select':
      return 'select'
    case 'date':
      return 'date-range'
    case 'region':
      return 'region'
    case 'industry':
      return 'industry'
    default:
      return null
  }
}

/**
 * 从列的 `formField` 配置自动推导一个 `ProTableFilterField`。
 * 当 `tableFilter: true` 时被调用。
 */
function deriveFilterFromFormField(
  col: Record<string, any>,
): ProTableFilterField | null {
  const ff = col.formField
  if (!ff) return null

  const cfg = ff === true ? {} : ff
  const formType: string = cfg.type ?? 'text'
  const filterType = formTypeToFilterType(formType)
  if (!filterType) return null

  const label = cfg.label || (typeof col.title === 'string' ? col.title : col.key)

  const field: ProTableFilterField = {
    type: filterType,
    key: col.key as string,
    label,
    placeholder: cfg.placeholder,
  }

  // select 类型：复用 options / loadOptions
  if (filterType === 'select') {
    if (cfg.options) field.options = cfg.options
    if (cfg.loadOptions) field.loadOptions = cfg.loadOptions
  }

  return field
}

/**
 * 从 ProTable 列配置中自动收集筛选项。
 * 支持三种模式：
 * 1. `tableFilter: { type: 'select', ... }` — 手动指定（既有行为）
 * 2. `tableFilter: true` — 自动从 `formField` 推导
 * 3. 无 `tableFilter` — 该列不参与筛选
 */
export function collectTableFiltersFromColumns<T>(
  columns: Array<Record<string, unknown> & { tableFilter?: boolean | ProTableFilterField; formField?: any }>,
): ProTableFilterField[] {
  const out: ProTableFilterField[] = []
  for (const c of columns) {
    if (!c.tableFilter) continue

    if (c.tableFilter === true) {
      // 自动推导模式
      const derived = deriveFilterFromFormField(c)
      if (derived) out.push(derived)
    } else {
      // 手动指定模式（既有行为，自动补全缺失的 key / label / placeholder）
      const tf = c.tableFilter as ProTableFilterField
      const fallbackKey = (c.key || c.dataIndex || '') as string
      const fallbackLabel = (typeof c.title === 'string' ? c.title : fallbackKey)
      out.push({
        key: tf.key || fallbackKey,
        label: tf.label || fallbackLabel,
        placeholder: tf.placeholder || fallbackLabel,
        ...tf,
      })
    }
  }
  return out
}
