import { Show, createSignal, type Component } from '../../utils/solidCompat'

export interface FilterSearchInputProps {
  value?: string
  onChange: (val: string | undefined) => void
  label?: string
  placeholder?: string
  disabled?: boolean
  size?: 'sm' | 'md'
  class?: string
}

/**
 * FilterSearchInput — 与 ProFilterTrigger 同高同框的关键词搜索芯片
 * 作为筛选的一种（type: 'input'），有值时品牌色点亮，可一键清除。
 */
export const FilterSearchInput: Component<FilterSearchInputProps> = (props) => {
  const [focused, setFocused] = createSignal(false)
  const active = () => !!(props.value && props.value.trim()) || focused()

  const clear = (e?: MouseEvent) => {
    e?.stopPropagation()
    e?.preventDefault()
    props.onChange(undefined)
  }

  return (
    <div
      class={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs transition-all duration-150 select-none ${
        props.disabled ? 'opacity-40 pointer-events-none' : ''
      } ${
        active()
          ? 'bg-[rgba(var(--brand-rgb),0.08)] border-[rgba(var(--brand-rgb),0.35)] text-[var(--brand)] font-semibold shadow-xs'
          : 'bg-[var(--bg-elevated,#fff)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--brand)]'
      } ${props.class || ''}`}
    >
      <span class="i-carbon-search text-sm shrink-0 opacity-80" />
      <input
        type="text"
        disabled={props.disabled}
        value={props.value || ''}
        placeholder={props.placeholder || props.label || '搜索'}
        class={`bg-transparent border-none outline-none text-xs transition-[width] duration-150 text-[var(--text-primary)] placeholder:text-[var(--text-muted)] placeholder:font-normal font-medium ${
          focused() || (props.value && props.value.trim())
            ? 'w-[6.5rem] max-w-[8rem]'
            : 'w-[4.25rem]'
        }`}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onInput={(e) => {
          const v = (e.currentTarget as HTMLInputElement).value
          props.onChange(v.trim() ? v : undefined)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            clear()
            ;(e.currentTarget as HTMLInputElement).blur()
          }
        }}
      />
      <Show when={!!(props.value && props.value.trim())}>
        <button
          type="button"
          onClick={(e) => clear(e)}
          class="shrink-0 size-3.5 -mr-1 rounded-full flex items-center justify-center text-[var(--brand)] hover:bg-[rgba(var(--brand-rgb),0.18)] transition cursor-pointer"
          title="清除搜索"
          aria-label="清除搜索"
        >
          <span class="i-carbon-close text-[11px]" />
        </button>
      </Show>
    </div>
  )
}

export default FilterSearchInput
