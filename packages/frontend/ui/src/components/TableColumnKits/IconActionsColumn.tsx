/**
 * Table 列级装配：行内图标操作（支持 size、Popconfirm、三级溢出「更多」）
 */
import type { TableColumn } from '../Table'
import { TableRowActionButtons } from './TableRowActionButtons'
import type { TableRowIconAction } from './iconActionTypes'

export type { TableRowIconAction }

export interface IconActionsColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  fixed?: 'left' | 'right'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  actions: TableRowIconAction<T>[]
  /** 常显上限；超出收纳到「更多」下拉（先按 when 过滤，再扣 pinEnd） */
  maxVisible?: number
  /** 始终钉在末尾的操作 id（如 delete），不进下拉、不计入 maxVisible */
  pinEndIds?: string[]
  overflowLabel?: string
  overflowIcon?: string
}

/**
 * 行末「图标 + 可选 Popconfirm」操作列。编辑/打开侧栏请勿再套 Popconfirm。
 * 带 maxVisible 时形成三级模型：常显 → 更多下拉 → pinEnd（危险操作）。
 */
export function iconActionsColumn<T>(cfg: IconActionsColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'actions',
    title: cfg.title,
    width: cfg.width,
    align: cfg.align ?? 'right',
    fixed: cfg.fixed ?? 'right',
    render: (row) => (
      <TableRowActionButtons
        row={row}
        actions={cfg.actions}
        size={cfg.size}
        maxVisible={cfg.maxVisible}
        pinEndIds={cfg.pinEndIds}
        overflowLabel={cfg.overflowLabel}
        overflowIcon={cfg.overflowIcon}
      />
    ),
  }
}

export interface StandardActionsConfig<T> {
  key?: string
  title?: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  fixed?: 'left' | 'right'
  onEdit?: (row: T) => void
  onDetail?: (row: T) => void
  onDelete?: (row: T) => void | Promise<void>
  deleteConfirmTitle?: (row: T) => string
  disabled?: (row: T, actionId: 'edit' | 'detail' | 'delete') => boolean
  when?: (row: T, actionId: 'edit' | 'detail' | 'delete') => boolean
  extra?: TableRowIconAction<T>[]
  maxVisible?: number
  pinEndIds?: string[]
}

/** 规范化行末操作列：编辑 / 详情 / 删除 + 自定义扩展 */
export function standardActionsColumn<T>(cfg: StandardActionsConfig<T>): TableColumn<T> {
  const actions: TableRowIconAction<T>[] = []

  if (cfg.onDetail) {
    actions.push({
      id: 'detail',
      icon: 'i-carbon-view',
      label: '查看详情',
      when: (row) => cfg.when?.(row, 'detail') ?? true,
      disabled: (row) => cfg.disabled?.(row, 'detail') ?? false,
      onAction: cfg.onDetail,
    })
  }

  if (cfg.onEdit) {
    actions.push({
      id: 'edit',
      icon: 'i-carbon-edit',
      label: '编辑',
      when: (row) => cfg.when?.(row, 'edit') ?? true,
      disabled: (row) => cfg.disabled?.(row, 'edit') ?? false,
      onAction: cfg.onEdit,
    })
  }

  if (cfg.extra) actions.push(...cfg.extra)

  if (cfg.onDelete) {
    actions.push({
      id: 'delete',
      icon: 'i-carbon-trash-can',
      label: '删除',
      hoverStyle: 'danger',
      when: (row) => cfg.when?.(row, 'delete') ?? true,
      disabled: (row) => cfg.disabled?.(row, 'delete') ?? false,
      popconfirm: {
        title: (row) => cfg.deleteConfirmTitle?.(row) ?? '确认删除该项？',
        description: () => '删除后数据可能无法恢复，请谨慎操作。',
        okVariant: 'danger',
      },
      onAction: cfg.onDelete,
    })
  }

  return iconActionsColumn({
    key: cfg.key,
    title: cfg.title ?? '操作',
    width: cfg.width,
    align: cfg.align,
    fixed: cfg.fixed,
    actions,
    maxVisible: cfg.maxVisible,
    pinEndIds: cfg.pinEndIds ?? (cfg.onDelete ? ['delete'] : undefined),
  })
}
