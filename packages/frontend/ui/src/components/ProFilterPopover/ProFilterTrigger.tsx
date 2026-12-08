import { Show, mergeProps } from '../../utils/solidCompat'
import { Tooltip } from '../Tooltip'
import type { ProFilterTriggerProps } from './types'

export function ProFilterTrigger(rawProps: ProFilterTriggerProps) {
  const props = mergeProps({ size: 'sm' as const }, rawProps)

  const content = () => (
    <div
      role="button"
      tabIndex={props.disabled ? -1 : 0}
      class={`inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-xs font-500 cursor-pointer select-none transition-all duration-150 ${
        props.disabled ? 'opacity-40 pointer-events-none cursor-not-allowed' : ''
      } ${
        props.isActive
          ? 'bg-[rgba(var(--brand-rgb),0.08)] border-[rgba(var(--brand-rgb),0.35)] text-[var(--brand)] font-semibold shadow-xs'
          : 'bg-[var(--bg-elevated,#fff)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--brand)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
      } ${props.class || ''}`}
    >
      <Show when={props.icon}>
        <span class={`${props.icon} text-sm shrink-0`} />
      </Show>

      <span class="truncate max-w-[140px]">
        {props.isActive ? (props.activeLabel ?? props.label) : props.label}
      </span>

      <Show
        when={props.isActive && props.onClear}
        fallback={
          <span class="i-carbon-chevron-down text-[10px] shrink-0 opacity-60 ml-0.5" />
        }
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            e.preventDefault()
            props.onClear?.(e)
          }}
          class="shrink-0 size-3.5 -mr-1 rounded-full flex items-center justify-center text-[var(--brand)] hover:bg-[rgba(var(--brand-rgb),0.18)] transition cursor-pointer"
          title="清除此筛选"
          aria-label="清除此筛选"
        >
          <span class="i-carbon-close text-[11px]" />
        </button>
      </Show>
    </div>
  )

  return (
    <Show when={props.tooltip} fallback={content()}>
      <Tooltip content={props.tooltip!}>
        {content()}
      </Tooltip>
    </Show>
  )
}
