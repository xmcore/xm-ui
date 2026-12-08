import { createSignal, createMemo, onSettled, For, Show } from '../../utils/solidCompat'
import { XmDropdownPanel } from '../XmDropdownPanel'
import { Input } from '../Input'
import { renderOptionIcon } from '../SelectOptionItem'
import { ProFilterTrigger } from './ProFilterTrigger'
import type { SelectOption } from '../Select'
import type { SelectFilterPopoverProps } from './types'

export function SelectFilterPopover(props: SelectFilterPopoverProps) {
  const [query, setQuery] = createSignal('')
  const [asyncOptions, setAsyncOptions] = createSignal<SelectOption[]>([])

  onSettled(() => {
    if (props.field.loadOptions) {
      props.field
        .loadOptions('')
        .then((opts) => setAsyncOptions(opts))
        .catch(() => setAsyncOptions([]))
    }
  })

  const rawOptions = createMemo(() => {
    if (props.field.loadOptions && asyncOptions().length > 0) {
      return asyncOptions()
    }
    const resolved =
      typeof props.field.options === 'function' ? props.field.options() : props.field.options
    return resolved || []
  })

  const allOptions = createMemo(() =>
    rawOptions().map((o) => ({
      value: String(o.value),
      label: o.label || String(o.value),
      icon: o.icon,
      count: typeof o.count === 'number' ? o.count : undefined,
    }))
  )

  const isActive = () => !!props.value && props.value !== 'all'

  const activeLabel = () => {
    if (!props.value || props.value === 'all') return props.field.label || '筛选'
    const hit = allOptions().find((o) => o.value === props.value)
    return hit ? hit.label : props.value
  }

  const filteredOptions = createMemo(() => {
    const q = query().trim().toLowerCase()
    if (!q) return allOptions()
    return allOptions().filter((o) => o.label.toLowerCase().includes(q))
  })

  const resolveIcon = () => {
    if (props.field.prefixIcon) return props.field.prefixIcon
    const k = (props.field.key || '').toLowerCase()
    const l = (props.field.label || '').toLowerCase()
    if (k.includes('sort') || l.includes('排序')) return 'i-carbon-arrows-vertical'
    if (k.includes('date') || k.includes('time') || l.includes('时间') || l.includes('日期')) {
      return 'i-carbon-calendar'
    }
    if (k.includes('cat') || l.includes('分类')) return 'i-carbon-category'
    if (k.includes('mode') || k.includes('周期') || l.includes('周期') || l.includes('模式')) {
      return 'i-carbon-event-schedule'
    }
    if (k.includes('media') || l.includes('形态') || l.includes('媒体')) return 'i-carbon-layers'
    if (k.includes('schedule') || l.includes('排期')) return 'i-carbon-alarm'
    if (k.includes('tenant') || l.includes('租户')) return 'i-carbon-enterprise'
    if (k.includes('plan') || l.includes('套餐') || l.includes('版本')) return 'i-carbon-ticket'
    if (k.includes('role') || l.includes('角色')) return 'i-carbon-user-role'
    return 'i-carbon-filter'
  }

  return (
    <XmDropdownPanel
      align="left"
      showArrow={true}
      arrowBg="var(--bg-elevated, #ffffff)"
      arrowBorder="var(--border-subtle, #e5e7eb)"
      panelClass="w-[260px] max-w-[calc(100vw-32px)] p-3.5 bg-[var(--bg-elevated,#ffffff)] border border-[var(--border-subtle,#e5e7eb)] rounded-2xl shadow-xl select-none box-border"
      preventContentClose={true}
      closeOnClickOutside={true}
      trigger={(ctx) => (
        <ProFilterTrigger
          icon={resolveIcon()}
          label={props.field.label || props.field.placeholder || '筛选'}
          activeLabel={activeLabel()}
          isActive={isActive()}
          tooltip={ctx.open() ? undefined : `按${props.field.label || props.field.placeholder || '选项'}筛选`}
          onClear={() => props.onChange(undefined)}
          size={props.size}
        />
      )}
    >
      {(ctx) => {
        const handleSelect = (val: string | undefined) => {
          props.onChange(val)
          ctx.close()
          setQuery('')
        }

        return (
          <>
            {/* 顶栏 */}
            <div class="flex items-center justify-between pb-1.5 border-b border-[var(--border-subtle)] text-xs gap-2">
              <span class="font-600 text-[var(--text-primary)] flex items-center gap-1.5 shrink-0">
                <span class={`${resolveIcon()} text-[var(--brand)] text-sm shrink-0`} />
                <span>筛选{props.field.label || ''}</span>
              </span>
              <button
                type="button"
                onClick={() => handleSelect(undefined)}
                class="text-[11px] text-[var(--text-muted)] hover:text-[var(--brand)] cursor-pointer transition font-medium shrink-0 bg-transparent border-none"
              >
                全部 (重置)
              </button>
            </div>

            {/* 选项 > 6 时提供即时搜索框 */}
            <Show when={allOptions().length > 6}>
              <div class="mt-2 mb-1">
                <Input
                  size="sm"
                  prefixIcon="i-carbon-search"
                  placeholder="搜索选项..."
                  clearable={true}
                  value={query()}
                  onInput={setQuery}
                />
              </div>
            </Show>

            {/* 选项列表 */}
            <div class="max-h-52 overflow-y-auto xm-scrollbar flex flex-col gap-0.5 px-0.5 mt-1">
              <Show
                when={filteredOptions().length > 0}
                fallback={
                  <div class="py-4 text-center text-xs text-[var(--text-muted)]">
                    暂无匹配选项
                  </div>
                }
              >
                <For keyed={false} each={filteredOptions()}>
                  {(opt) => {
                    const isSelected = createMemo(() => props.value === opt().value)
                    const isAll = () => opt().value === 'all' || opt().value === ''
                    return (
                      <div
                        onClick={() => handleSelect(isAll() ? undefined : opt().value)}
                        class={`flex items-center justify-between px-2 py-1.5 rounded-lg cursor-pointer transition text-xs ${
                          isSelected()
                            ? 'bg-[rgba(var(--brand-rgb),0.1)] text-[var(--brand)] font-600'
                            : 'hover:bg-[var(--bg-hover)] text-[var(--text-primary)]'
                        }`}
                      >
                        <div class="flex items-center gap-1.5 min-w-0">
                          <Show when={opt().icon}>
                            <span class="shrink-0 flex items-center">
                              {renderOptionIcon(opt().icon)}
                            </span>
                          </Show>
                          <span class="truncate flex-1 min-w-0" title={opt().label}>
                            {opt().label}
                          </span>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0 ml-1.5">
                          <Show when={typeof opt().count === 'number'}>
                            <span
                              class={`min-w-[18px] h-[16px] px-1 inline-flex items-center justify-center rounded-full text-[10px] font-mono leading-none ${
                                isSelected()
                                  ? 'bg-[var(--brand)] text-white font-bold'
                                  : opt().count! > 0
                                    ? 'bg-[var(--brand-10)] text-[var(--brand)] font-semibold border border-[rgba(var(--brand-rgb),0.2)]'
                                    : 'text-[var(--text-muted)]'
                              }`}
                            >
                              {opt().count}
                            </span>
                          </Show>
                          <Show when={isSelected()}>
                            <span class="i-carbon-checkmark text-sm text-[var(--brand)]" />
                          </Show>
                        </div>
                      </div>
                    )
                  }}
                </For>
              </Show>
            </div>
          </>
        )
      }}
    </XmDropdownPanel>
  )
}
