import { createMemo, For, Show } from '../../utils/solidCompat'
import { XmDropdownPanel } from '../XmDropdownPanel'
import { renderOptionIcon } from '../SelectOptionItem'
import { ProFilterTrigger } from './ProFilterTrigger'
import type { StatusFilterPopoverProps } from './types'

function getStatusDotColor(val: string): string {
  const v = val.toLowerCase()
  if (['active', 'approved', 'success', 'paid', 'online'].includes(v)) {
    return 'bg-emerald-500 ring-emerald-200'
  }
  if (['pending', 'trial', 'waiting', 'review', 'warning'].includes(v)) {
    return 'bg-amber-500 ring-amber-200'
  }
  if (['banned', 'rejected', 'failed', 'deleted', 'danger', 'suspended'].includes(v)) {
    return 'bg-rose-500 ring-rose-200'
  }
  return 'bg-slate-400 ring-slate-200'
}

export function StatusFilterPopover(props: StatusFilterPopoverProps) {
  const isActive = () => !!props.value && props.value !== 'all'

  const resolvedOptions = createMemo(() => {
    const raw = typeof props.options === 'function' ? props.options() : props.options
    return (raw || []).map((o) => ({
      value: String(o.value),
      label: o.label || String(o.value),
      icon: o.icon,
    }))
  })

  const panelLabel = () => props.label || '状态'

  const activeLabel = () => {
    if (!props.value || props.value === 'all') return panelLabel()
    const hit = resolvedOptions().find((o) => o.value === props.value)
    return hit ? hit.label : props.value
  }

  return (
    <XmDropdownPanel
      align="left"
      showArrow={true}
      arrowBg="var(--bg-elevated, #ffffff)"
      arrowBorder="var(--border-subtle, #e5e7eb)"
      panelClass="w-[240px] max-w-[calc(100vw-32px)] p-3.5 bg-[var(--bg-elevated,#ffffff)] border border-[var(--border-subtle,#e5e7eb)] rounded-2xl shadow-xl select-none box-border"
      preventContentClose={true}
      closeOnClickOutside={true}
      trigger={(ctx) => (
        <ProFilterTrigger
          icon="i-carbon-condition-wait-point"
          label={props.label || '状态'}
          activeLabel={activeLabel()}
          isActive={isActive()}
          tooltip={ctx.open() ? undefined : '按状态筛选'}
          onClear={() => props.onChange(undefined)}
          disabled={props.disabled}
          size={props.size}
        />
      )}
    >
      {(ctx) => {
        const handleSelect = (val: string | undefined) => {
          props.onChange(val)
          ctx.close()
        }

        return (
          <>
            {/* 顶栏 */}
            <div class="flex items-center justify-between pb-1.5 border-b border-[var(--border-subtle)] text-xs gap-2">
              <span class="font-600 text-[var(--text-primary)] flex items-center gap-1.5 shrink-0">
                <span class="i-carbon-condition-wait-point text-[var(--brand)] text-sm shrink-0" />
                <span>筛选{panelLabel()}</span>
              </span>
              <button
                type="button"
                onClick={() => handleSelect(undefined)}
                class="text-[11px] text-[var(--text-muted)] hover:text-[var(--brand)] cursor-pointer transition font-medium shrink-0 bg-transparent border-none"
              >
                全部 (重置)
              </button>
            </div>

            {/* 状态选项列表 */}
            <div class="flex flex-col gap-0.5 mt-2">
              <For keyed={false} each={resolvedOptions()}>
                {(opt) => {
                  const isSelected = createMemo(() => props.value === opt().value)
                  const isAll = () => opt().value === 'all' || opt().value === ''
                  return (
                    <div
                      onClick={() => handleSelect(isAll() ? undefined : opt().value)}
                      class={`flex items-center justify-between px-2.5 py-1.5 rounded-lg cursor-pointer transition text-xs ${
                        isSelected()
                          ? 'bg-[rgba(var(--brand-rgb),0.1)] text-[var(--brand)] font-600'
                          : 'hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                      }`}
                    >
                      <div class="flex items-center gap-2 min-w-0 flex-1">
                        <Show
                          when={opt().icon}
                          fallback={
                            <Show
                              when={!isAll()}
                              fallback={<span class="size-2 rounded-full bg-slate-300 inline-block shrink-0" />}
                            >
                              <span class={`size-2 rounded-full inline-block ring-2 shrink-0 ${getStatusDotColor(opt().value)}`} />
                            </Show>
                          }
                        >
                          <span class="shrink-0 flex items-center">{renderOptionIcon(opt().icon)}</span>
                        </Show>
                        <span class="truncate min-w-0" title={opt().label}>
                          {opt().label}
                        </span>
                      </div>

                      <Show when={isSelected()}>
                        <span class="i-carbon-checkmark text-sm text-[var(--brand)] shrink-0" />
                      </Show>
                    </div>
                  )
                }}
              </For>
            </div>
          </>
        )
      }}
    </XmDropdownPanel>
  )
}
