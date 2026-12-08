/** 行内图标操作项类型（与 IconActionsColumn 解耦，避免循环依赖） */
export interface TableRowIconAction<T> {
  id: string
  icon: string
  label: string
  hoverStyle?: 'default' | 'danger'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  when?: (row: T) => boolean
  disabled?: (row: T) => boolean
  popconfirm?: {
    title: (row: T) => string
    description?: (row: T) => string | undefined
    okVariant?: 'danger' | 'primary' | 'warning'
    confirmInput?: {
      expected: (row: T) => string
      placeholder?: (row: T) => string | undefined
    }
  }
  confirmTitle?: string | ((row: T) => string)
  confirmDescription?: string | ((row: T) => string | undefined)
  confirmOkVariant?: 'danger' | 'primary' | 'warning'
  onAction: (row: T) => void | Promise<void>
}
