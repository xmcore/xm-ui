import { xmZVar } from '@xmcore/tokens';
import { type JSX, createSignal, createMemo, createEffect, Show, merge, onSettled, Portal } from '../utils/solidCompat';
import { computeSelectPopoverPosition } from './selectDropdownPosition';
import { resolveSelectTriggerFloorPx, selectTriggerBoxFloor, mergeSelectBoxStyle } from './selectTriggerMinWidth';
import { renderOptionIcon, type SelectOption } from './SelectOptionItem';
import { SelectOptionsList } from './SelectOptionsList';
import { SelectTriggerAffixes } from './SelectTriggerAffixes';
import { useGlass } from '../contexts/GlassContext';
/**
 * Select — XM选择器（下拉层 Portal + fixed，避免被父级 overflow 裁切）
 */

import './Select.css'

export { type SelectOption }

export interface SelectProps {
  options: (SelectOption | string | number)[]; value?: string; onChange?: (value: string) => void; placeholder?: string; label?: string; error?: string; disabled?: boolean; class?: string
  triggerClass?: string; searchable?: boolean; searchPlaceholder?: string; size?: 'xs' | 'sm' | 'md' | 'lg'; prefixIcon?: string; clearable?: boolean; prompt?: string; style?: JSX.CSSProperties
  onSearch?: (query: string) => void; loadOptions?: (query?: string) => Promise<SelectOption[]>
  glass?: boolean; onRefresh?: () => void; refreshing?: boolean; refreshTooltip?: string
  /** 触发器右侧自定义后缀（与刷新、清除、箭头同排；点击不触发展开/收起） */
  suffix?: JSX.Element
  onLoadMore?: () => void; loadingMore?: boolean; hasMore?: boolean
  /** 触发器最小宽度。默认不按选项文案撑开。传入数字时作为下限，且不超过父槽。style 里的 width / min-width / max-width / flex 优先 */
  triggerMinWidth?: number | 'options' | false
}

export function Select(rawProps: SelectProps) {
  const props = merge({ searchable: true }, rawProps)
  const inheritedGlass = useGlass()
  const isGlass = () => props.glass ?? inheritedGlass()
  
  const [open, setOpen] = createSignal(false)
  const [query, setQuery] = createSignal('')
  const [popoverPos, setPopoverPos] = createSignal({ top: 0, left: 0, width: 200 })
  let ref: HTMLDivElement | undefined, dropdownRef: HTMLDivElement | undefined, searchInputRef: HTMLInputElement | undefined;

  function updateDropdownPosition() {
    if (!ref) return
    setPopoverPos(computeSelectPopoverPosition(ref, dropdownRef));
  }

  const handleClickOutside = (e: MouseEvent | PointerEvent) => {
    if (ref?.contains(e.target as Node) || dropdownRef?.contains(e.target as Node)) return
    setOpen(false)
  }
  onSettled(() => {
    document.addEventListener('mousedown', handleClickOutside, true)
    document.addEventListener('pointerdown', handleClickOutside, true)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true)
      document.removeEventListener('pointerdown', handleClickOutside, true)
    }
  })

  createEffect(
  open,
  (is) => {
    if (!is) return
    updateDropdownPosition()
    requestAnimationFrame(() => updateDropdownPosition())
    const onReposition = () => updateDropdownPosition()
    window.addEventListener('scroll', onReposition, true)
    window.addEventListener('resize', onReposition)
    return () => { window.removeEventListener('scroll', onReposition, true); window.removeEventListener('resize', onReposition) }
  }
)

  createEffect(
  open,
  (is) => {
    if (!is) {
      setQuery('')
    } else if (props.searchable) {
      queueMicrotask(() => { searchInputRef?.focus(); searchInputRef?.select() })
    }
  },
  { defer: true }
)

  const [asyncOptions, setAsyncOptions] = createSignal<SelectOption[]>([])
  onSettled(() => {
    if (props.loadOptions) {
      props.loadOptions('')
        .then(res => queueMicrotask(() => setAsyncOptions(res)))
        .catch(() => queueMicrotask(() => setAsyncOptions([])))
    }
  })

  createEffect(
    () => [query(), open(), props.loadOptions, props.onSearch] as const,
    ([q, isOpen, loadOptions, onSearch]) => {
      if (loadOptions && isOpen) {
        const timer = setTimeout(() => {
          loadOptions(q)
            .then(res => queueMicrotask(() => setAsyncOptions(res)))
            .catch(() => queueMicrotask(() => setAsyncOptions([])))
        }, 250)
        return () => clearTimeout(timer)
      } else if (onSearch) {
        const timer = setTimeout(() => { onSearch(q) }, 250)
        return () => clearTimeout(timer)
      }
    }
  )

  const stableOptions = createMemo<SelectOption[]>(() => {
    const raw = props.loadOptions ? asyncOptions() : props.options
    if (!Array.isArray(raw)) return []
    return raw.filter(Boolean).map(opt =>
      typeof opt === 'string' || typeof opt === 'number' ? { label: String(opt), value: String(opt) } : opt as SelectOption
    )
  })

  const filteredOptions = createMemo(() => {
    const opts = stableOptions()
    if (props.loadOptions || props.onSearch || !props.searchable) return opts
    const q = query().trim().toLowerCase()
    return q ? opts.filter(o => ((o.label || '').toLowerCase().includes(q) || (o.value || '').toLowerCase().includes(q))) : opts
  })

  const triggerFloorPx = createMemo(() => {
    if (typeof props.triggerMinWidth !== 'number') return undefined;
    const labels = stableOptions().map((o) => String(o.label ?? o.value ?? ''));
    return resolveSelectTriggerFloorPx(
      props.triggerMinWidth,
      labels,
      props.placeholder || '请选择',
      props.size || 'sm',
    );
  });

  const rootMinWidthStyle = createMemo(() => selectTriggerBoxFloor(props.triggerMinWidth, triggerFloorPx()))

  const selectedOption = createMemo(() => {
    const opts = stableOptions()
    const targetVal = props.value
    for (const opt of opts) {
      if (opt && opt.children) {
        const found = opt.children.find(c => c && c.value === targetVal)
        if (found) return found
      }
    }
    return opts.find(opt => opt && opt.value === targetVal)
  })

  const selectedLabel = createMemo(() => selectedOption()?.label || props.placeholder || '请选择')
  const [activeHoverVal, setActiveHoverVal] = createSignal<string | null>(null)

  const SIZE_CLASSES = {
    xs: '!h-[26px] !min-h-[26px] text-[11px] !rounded-md !px-2',
    sm: '!h-[32px] !min-h-[32px] text-xs !rounded-lg !px-2.5',
    md: '!h-[36px] !min-h-[36px] text-[13px] !rounded-[10px] !px-3',
    lg: '!h-[42px] !min-h-[42px] text-[14px] !rounded-[12px] !px-4',
  }

  return (
    <div
      class={`flex flex-col gap-1.5 pywebview-no-drag min-w-0 max-w-full ${props.class || ''}`}
      style={mergeSelectBoxStyle(rootMinWidthStyle(), props.style as Record<string, string> | undefined)}
    >
      <Show when={props.label}><label class="text-sm font-500 text-[var(--text-secondary)] ml-0.5">{props.label}</label></Show>
      <div ref={ref} class="relative w-full min-w-0 max-w-full">
        <Show when={!!props.searchable && open() && !props.disabled} fallback={
          <button
            type="button"
            class={[
              `xm-select-trigger ${SIZE_CLASSES[props.size || 'sm']} ${props.triggerClass || ''}`,
              {
                'xm-select-error': !!props.error,
                'xm-select-open': open(),
                'xm-select-disabled': !!props.disabled,
                'xm-select-glass': isGlass(),
                'xm-select-size-xs': props.size === 'xs',
                'xm-select-size-sm': props.size === 'sm' || !props.size,
                'xm-select-size-md': props.size === 'md',
                'xm-select-size-lg': props.size === 'lg',
              }
            ]}
            disabled={props.disabled}
            onClick={() => !props.disabled && setOpen((v) => !v)}
          >
            <div class="flex items-center gap-2 overflow-hidden flex-1 min-w-0 mr-1.5">
              <Show when={props.prefixIcon}>
                <span class={`${props.prefixIcon} flex-shrink-0 text-[var(--text-muted)] ${props.size === 'xs' ? 'text-[10px]' : props.size === 'sm' || !props.size ? 'text-[12px]' : 'text-base'}`} />
              </Show>
              <Show when={props.prompt}>
                <span class="flex-shrink-0 text-[var(--text-muted)] font-800 pointer-events-none select-none">{props.prompt}:</span>
              </Show>
              <Show when={selectedOption()?.icon}>
                <span class="flex-shrink-0 opacity-80 scale-95 flex items-center">
                  {renderOptionIcon(selectedOption()?.icon)}
                </span>
              </Show>
              <span class="min-w-0 flex-1" style={{ color: isGlass() ? '#ffffff' : (props.value ? 'var(--text-primary)' : 'var(--text-muted)'), overflow: 'hidden', 'text-overflow': 'ellipsis', 'white-space': 'nowrap', 'text-align': 'left' }}>{selectedLabel()}</span>
            </div>
            <SelectTriggerAffixes
              variant="trigger"
              disabled={props.disabled}
              onRefresh={props.onRefresh}
              refreshing={props.refreshing}
              refreshTooltip={props.refreshTooltip}
              suffix={props.suffix}
              clearable={props.clearable}
              value={props.value}
              onChange={props.onChange}
              open={open()}
            />
          </button>
        }>
          <div
            role="combobox"
            aria-expanded={true}
            class={[
              `xm-select-trigger xm-select-open ${SIZE_CLASSES[props.size || 'sm']} ${props.triggerClass || ''}`,
              {
                'xm-select-error': !!props.error,
                'xm-select-glass': isGlass(),
                'xm-select-size-xs': props.size === 'xs',
                'xm-select-size-sm': props.size === 'sm' || !props.size,
                'xm-select-size-md': props.size === 'md',
                'xm-select-size-lg': props.size === 'lg',
              }
            ]}
          >
            <Show when={props.prompt}>
              <span class="flex-shrink-0 text-[var(--text-muted)] font-800 pointer-events-none select-none mr-1.5">{props.prompt}:</span>
            </Show>
            <input ref={searchInputRef} type="text" class="xm-select-combobox-input" placeholder={props.searchPlaceholder || '输入关键字筛选…'} value={query()} onInput={(e) => setQuery(e.currentTarget.value)} onKeyDown={(e) => { if (e.key === 'Escape') setOpen(false) }} onClick={(e) => e.stopPropagation()} onMouseDown={(e) => e.stopPropagation()} />
            <SelectTriggerAffixes
              variant="combobox"
              disabled={props.disabled}
              onRefresh={props.onRefresh}
              refreshing={props.refreshing}
              refreshTooltip={props.refreshTooltip}
              suffix={props.suffix}
              onOpenChange={setOpen}
            />
          </div>
        </Show>
        <Show when={open()}>
          <Portal>
            <div
              ref={dropdownRef}
              class="xm-select-dropdown-portal pointer-events-auto"
              style={{
                position: 'fixed',
                top: `${popoverPos().top}px`,
                left: `${popoverPos().left}px`,
                width: `${popoverPos().width}px`,
                'max-width': `${popoverPos().width}px`,
                'z-index': ref?.closest('.xm-popover-popup') ? xmZVar('dropdownRaised') : xmZVar('dropdown'),
                background: 'transparent',
                border: 'none',
              }}
            >
              <div
                class={`xm-select-dropdown ${isGlass() ? 'xm-select-glass-dropdown' : ''}`}
                style={{
                  'border-radius': '12px',
                  padding: '4px',
                  overflow: 'hidden',
                }}
              >
                <SelectOptionsList
                  options={filteredOptions()}
                  resetKey={query()}
                  selectedValue={props.value}
                  onChange={props.onChange}
                  activeHoverVal={activeHoverVal()}
                  setActiveHoverVal={setActiveHoverVal}
                  setOpen={setOpen}
                  onLoadMore={props.onLoadMore}
                  loadingMore={props.loadingMore}
                  hasMore={props.hasMore}
                />
              </div>
            </div>
          </Portal>
        </Show>
      </div>
      <Show when={props.error}><span class="text-xs" style={{ color: 'var(--danger, #ef4444)', 'margin-left': '2px' }}>{props.error}</span></Show>
    </div>
  )
}
