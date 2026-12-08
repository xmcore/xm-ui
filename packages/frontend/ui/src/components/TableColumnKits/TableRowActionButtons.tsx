import { For, Show, createMemo, createSignal } from '../../utils/solidCompat'
import { Popconfirm } from '../Popconfirm'
import { IconButton } from '../IconButton'
import { Popover } from '../Popover'
import type { TableRowIconAction } from './iconActionTypes'

function resolvePopconfirm<T>(a: TableRowIconAction<T>) {
  if (a.popconfirm) return a.popconfirm
  if (a.confirmTitle) {
    return {
      title: typeof a.confirmTitle === 'function' ? a.confirmTitle : () => a.confirmTitle as string,
      description:
        typeof a.confirmDescription === 'function'
          ? a.confirmDescription
          : () => a.confirmDescription as string | undefined,
      okVariant:
        a.confirmOkVariant ?? (a.hoverStyle === 'danger' || a.id === 'delete' ? 'danger' : 'primary'),
    }
  }
  return undefined
}

function ActionIconBtn<T>(props: {
  row: T
  action: TableRowIconAction<T>
  size: 'xs' | 'sm' | 'md' | 'lg'
}) {
  const pop = () => resolvePopconfirm(props.action)
  return (
    <Show
      when={pop() != null}
      fallback={
        <IconButton
          type="button"
          icon={props.action.icon}
          size={props.size}
          shape="circle"
          title={props.action.label}
          aria-label={props.action.label}
          disabled={props.action.disabled?.(props.row)}
          hoverStyle={props.action.hoverStyle ?? 'default'}
          onClick={() => void props.action.onAction(props.row)}
        />
      }
    >
      <Popconfirm
        title={pop()!.title(props.row)}
        description={pop()!.description?.(props.row)}
        okVariant={pop()!.okVariant}
        placement="topLeft"
        confirmInput={
          pop()!.confirmInput
            ? {
                expected: pop()!.confirmInput!.expected(props.row),
                placeholder: pop()!.confirmInput!.placeholder?.(props.row),
              }
            : undefined
        }
        onConfirm={async () => {
          await props.action.onAction(props.row)
        }}
      >
        <span class="inline-flex">
          <IconButton
            type="button"
            icon={props.action.icon}
            size={props.size}
            shape="circle"
            title={props.action.label}
            aria-label={props.action.label}
            disabled={props.action.disabled?.(props.row)}
            hoverStyle={props.action.hoverStyle ?? (props.action.id === 'delete' ? 'danger' : 'default')}
            onClick={(e) => e.preventDefault()}
          />
        </span>
      </Popconfirm>
    </Show>
  )
}

export interface TableRowActionButtonsProps<T> {
  row: T
  actions: TableRowIconAction<T>[]
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** 常显上限；超出收纳到「更多」下拉（先按 when 过滤，再扣 pinEnd） */
  maxVisible?: number
  /** 始终钉在末尾的操作 id（如 delete），不进下拉、不计入 maxVisible */
  pinEndIds?: string[]
  overflowLabel?: string
  overflowIcon?: string
}

/**
 * 行内图标操作按钮组：三级模型（常显 / Popover Portal 更多 / 末尾钉死危险操作）
 * 「更多」必须用 Popover（Portal + fixed），避免被表格 overflow 裁切。
 */
export function TableRowActionButtons<T>(props: TableRowActionButtonsProps<T>) {
  const colSize = () => props.size || 'sm'
  const [moreOpen, setMoreOpen] = createSignal(false)
  const parts = createMemo(() => {
    const visible = (props.actions ?? []).filter((a) => (a.when ? a.when(props.row) : true))
    const pinSet = new Set(props.pinEndIds || [])
    const pinned = visible.filter((a) => pinSet.has(a.id))
    const rest = visible.filter((a) => !pinSet.has(a.id))
    const max = props.maxVisible
    if (max == null || rest.length <= max) {
      return { primary: rest, overflow: [] as TableRowIconAction<T>[], pinned }
    }
    return { primary: rest.slice(0, max), overflow: rest.slice(max), pinned }
  })

  return (
    <div class="flex items-center justify-end gap-1">
      <For keyed={false} each={parts().primary}>
        {(a) => <ActionIconBtn row={props.row} action={a()} size={a().size || colSize()} />}
      </For>
      <Show when={parts().overflow.length > 0}>
        <Popover
          trigger="click"
          showArrow={true}
          placement="bottomRight"
          noPadding
          open={moreOpen()}
          onOpenChange={setMoreOpen}
          popupClass="!min-w-[160px] !p-0 !overflow-hidden"
          content={
            <div class="py-1">
              <For keyed={false} each={parts().overflow}>
                {(a) => {
                  const item = a()
                  const disabled = item.disabled?.(props.row)
                  const danger = item.hoverStyle === 'danger'
                  return (
                    <button
                      type="button"
                      disabled={disabled}
                      class={[
                        'w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-left transition-colors border-none bg-transparent',
                        disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-[var(--bg-hover,#f3f4f6)]',
                        danger ? 'text-[var(--danger,#ef4444)]' : 'text-[var(--text-primary)]',
                      ]}
                      onClick={() => {
                        if (disabled) return
                        setMoreOpen(false)
                        void item.onAction(props.row)
                      }}
                    >
                      <span
                        class={[
                          item.icon,
                          'text-base',
                          { 'text-[var(--text-secondary)]': !danger },
                        ]}
                      />
                      {item.label}
                    </button>
                  )
                }}
              </For>
            </div>
          }
        >
          <IconButton
            type="button"
            icon={props.overflowIcon || 'i-carbon-overflow-menu-horizontal'}
            size={colSize()}
            shape="circle"
            title={props.overflowLabel || '更多'}
            aria-label={props.overflowLabel || '更多'}
            active={moreOpen()}
          />
        </Popover>
      </Show>
      <For keyed={false} each={parts().pinned}>
        {(a) => <ActionIconBtn row={props.row} action={a()} size={a().size || colSize()} />}
      </For>
    </div>
  )
}
