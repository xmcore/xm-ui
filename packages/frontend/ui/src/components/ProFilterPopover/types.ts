import type { JSX } from '../../utils/solidCompat'
import type { SelectOption } from '../Select'
import type { ProTableFilterField } from '../proTableFilterTypes'

export interface ProFilterTriggerProps {
  icon?: string
  label: string
  activeLabel?: string | JSX.Element
  isActive?: boolean
  tooltip?: string
  onClear?: (e: MouseEvent) => void
  disabled?: boolean
  class?: string
  size?: 'sm' | 'md'
}

export interface ProductFilterPopoverProps {
  value?: string
  onChange: (val: string | undefined) => void
  label?: string
  options?: SelectOption[] | (() => SelectOption[])
  allowedKeys?: string[]
  disabled?: boolean
  size?: 'sm' | 'md'
}

export interface UserFilterPopoverProps {
  value?: string
  onChange: (val: string | undefined) => void
  label?: string
  placeholder?: string
  disabled?: boolean
  size?: 'sm' | 'md'
}

export interface StatusFilterPopoverProps {
  value?: string
  onChange: (val: string | undefined) => void
  label?: string
  options?: SelectOption[] | (() => SelectOption[])
  disabled?: boolean
  size?: 'sm' | 'md'
}

export interface DateRangeFilterPopoverProps {
  startDate?: string
  endDate?: string
  onChange: (start: string | undefined, end: string | undefined) => void
  label?: string
  disabled?: boolean
  size?: 'sm' | 'md'
}

export interface SelectFilterPopoverProps {
  field: ProTableFilterField
  value?: string
  onChange: (val: string | undefined) => void
  size?: 'sm' | 'md'
}

export interface ProFilterGroupProps {
  fields: ProTableFilterField[]
  values: Record<string, string | undefined>
  onChange: (next: Record<string, string | undefined>) => void
  onReset?: () => void
  /**
   * 各字段缺省值：与之相等时不视为「已激活」（不点亮触发器、不计入重置计数）。
   * 排序场景常传 `{ sort: 'created_desc' }`，清除时业务侧应回写到该缺省。
   */
  defaultValues?: Record<string, string | undefined>
  size?: 'sm' | 'md'
  class?: string
}
