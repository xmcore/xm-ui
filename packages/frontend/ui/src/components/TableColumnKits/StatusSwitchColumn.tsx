import { createSignal, Show, type JSX } from '../../utils/solidCompat';
import { Popconfirm } from '../Popconfirm';
import { Switch } from '../Switch';
/**
 * Table 列级装配：状态开关（Popconfirm 二次确认）
 */

import type { TableColumn } from '../Table';
import type { ProTableFilterField } from '../proTableFilterTypes';
export interface StatusSwitchColConfirm<T> {
  title: (row: T) => string
  description?: (row: T) => string | undefined
  okVariant?: 'primary' | 'danger'
}

export interface StatusSwitchColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  align?: 'left' | 'center' | 'right'
  /** 为 true 时渲染 Switch+确认；否则走 renderNotSwitchable */
  whenSwitchable?: (row: T) => boolean
  renderNotSwitchable?: (row: T) => JSX.Element
  /** 业务含义：行当前是否为「开启/正常」 */
  isOn?: (row: T) => boolean
  /** 用户确认后提交（如 updateStatus API） */
  onCommit?: (row: T, nextOn: boolean) => void | Promise<void>
  /** 从关切到开（如恢复、启用） */
  confirmToOn?: StatusSwitchColConfirm<T>
  /** 从开切到关（如暂停、禁用） */
  confirmToOff?: StatusSwitchColConfirm<T>
  ariaLabel?: (row: T) => string
  /** 平台表格工具栏：本列在 ProTable 中参与筛选时声明，仅 ProTable 消费 */
  tableFilter?: ProTableFilterField

  // 兼容简写/简易属性
  activeValue?: any
  inactiveValue?: any
  activeLabel?: string
  inactiveLabel?: string
  disabled?: (row: T) => boolean
  onToggle?: (row: T, nextStatus: any) => void | Promise<void>
}

function StatusSwitchCell<T>(props: { row: T; cfg: StatusSwitchColumnConfig<T> }) {
  const [op, setOp] = createSignal<boolean | null>(null)

  const isSwitchable = () => {
    if (typeof props.cfg.disabled === 'function' && props.cfg.disabled(props.row)) {
      return false
    }
    if (typeof props.cfg.whenSwitchable === 'function') {
      return props.cfg.whenSwitchable(props.row)
    }
    return true
  }

  const getIsOn = () => {
    if (typeof props.cfg.isOn === 'function') {
      return props.cfg.isOn(props.row)
    }
    const val = (props.row as any)?.status
    const activeVal = props.cfg.activeValue ?? 'active'
    return val === activeVal || val === true || val === 1
  }

  const getConfirmTitle = (toOn: boolean) => {
    if (toOn) {
      if (props.cfg.confirmToOn?.title) return props.cfg.confirmToOn.title(props.row)
      const label = props.cfg.activeLabel ?? '启用'
      return `确认${label}？`
    } else {
      if (props.cfg.confirmToOff?.title) return props.cfg.confirmToOff.title(props.row)
      const label = props.cfg.inactiveLabel ?? '禁用'
      return `确认${label}？`
    }
  }

  const getConfirmDescription = (toOn: boolean) => {
    if (toOn) {
      return props.cfg.confirmToOn?.description?.(props.row)
    } else {
      return props.cfg.confirmToOff?.description?.(props.row)
    }
  }

  const getOkVariant = (toOn: boolean) => {
    if (toOn) {
      return props.cfg.confirmToOn?.okVariant ?? 'primary'
    } else {
      return props.cfg.confirmToOff?.okVariant ?? 'danger'
    }
  }

  const handleCommit = async (toOn: boolean) => {
    if (typeof props.cfg.onCommit === 'function') {
      await props.cfg.onCommit(props.row, toOn)
    } else if (typeof props.cfg.onToggle === 'function') {
      const activeVal = props.cfg.activeValue ?? 'active'
      const inactiveVal = props.cfg.inactiveValue ?? 'disabled'
      const nextVal = toOn ? activeVal : inactiveVal
      await props.cfg.onToggle(props.row, nextVal)
    }
  }

  const renderFallback = () => {
    if (typeof props.cfg.renderNotSwitchable === 'function') {
      return props.cfg.renderNotSwitchable(props.row)
    }
    const isOn = getIsOn()
    const activeLabel = props.cfg.activeLabel ?? '正常'
    const inactiveLabel = props.cfg.inactiveLabel ?? '停用'
    return (
      <span class={isOn ? 'text-xs text-emerald-600 font-medium' : 'text-xs text-[var(--text-muted)]'}>
        {isOn ? activeLabel : inactiveLabel}
      </span>
    )
  }

  return (
    <Show
      when={isSwitchable()}
      fallback={renderFallback()}
    >
      <Popconfirm
        title={getConfirmTitle(op() === true)}
        description={getConfirmDescription(op() === true)}
        okVariant={getOkVariant(op() === true)}
        placement="top"
        onCancel={() => setOp(null)}
        onConfirm={async () => {
          const to = op()
          if (to === null) return
          try {
            await handleCommit(to)
          } finally {
            setOp(null)
          }
        }}
      >
        <Switch
          class="shrink-0"
          checked={getIsOn()}
          aria-label={props.cfg.ariaLabel?.(props.row) ?? '状态'}
          onChange={(next) => setOp(next)}
        />
      </Popconfirm>
    </Show>
  )
}

/** 将「可切换 / 只读态」行状态列声明为与全网用户、租户等页一致的列配置 */
export function statusSwitchColumn<T>(cfg: StatusSwitchColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'status',
    title: cfg.title,
    width: cfg.width,
    align: cfg.align,
    render: (row) => <StatusSwitchCell row={row} cfg={cfg} />,
    ...(cfg.tableFilter ? { tableFilter: cfg.tableFilter } : {}),
  }
}
