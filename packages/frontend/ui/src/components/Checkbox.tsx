import { createMemo, omit, JSX, Show } from '../utils/solidCompat';
/**
 * Checkbox — 复选框原子组件
 *
 * 精致小巧的勾选框，勾选线条纤细优雅
 */

export interface CheckboxProps {
  checked?: boolean
  onChange?: (checked: boolean) => void
  label?: string | JSX.Element
  description?: string | JSX.Element
  disabled?: boolean
  class?: string
  children?: JSX.Element
  /** 是否开启毛玻璃/磨砂透光玻璃样式 (Glassmorphism)，默认 false */
  glass?: boolean
}

export function Checkbox(props: CheckboxProps) {

  const uncheckBg = () => 'var(--checkbox-bg, var(--bg-card, #ffffff))'
  const uncheckBorder = () => 'var(--checkbox-border, var(--border, #d1d5db))'
  const labelTextClass = () => 'text-[var(--text-primary,#111827)]'
  const descTextClass = () => 'text-[var(--text-muted,#9ca3af)]'

  return (
    <label class={`relative flex items-center gap-2 select-none ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'} ${props.class || ''}`}>
      <div
        class="relative flex items-center justify-center flex-shrink-0"
        style={{
          position: 'relative',
          width: '16px',
          height: '16px',
          'min-width': '16px',
          'min-height': '16px',
          'flex-shrink': 0,
          overflow: 'hidden'
        }}
      >
        <input
          type="checkbox"
          checked={props.checked}
          onChange={(e) => !props.disabled && props.onChange?.((e.target as HTMLInputElement).checked)}
          disabled={props.disabled}
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            margin: 0,
            cursor: props.disabled ? 'not-allowed' : 'pointer',
            'z-index': 10
          }}
        />
        <div
          class="rounded transition-all duration-200 flex items-center justify-center"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            'border': `1px solid ${props.checked ? 'var(--checkbox-checked-border, var(--product-brand, var(--brand, #2f7ef6)))' : uncheckBorder()}`,
            'background-color': props.checked ? 'var(--checkbox-checked-bg, var(--product-brand, var(--brand, #2f7ef6)))' : uncheckBg(),
            'pointer-events': 'none'
          }}
        >
          <Show when={props.checked}>
            <svg
              style={{ width: '10px', height: '10px' }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--checkbox-checked-icon, white)"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </Show>
        </div>
      </div>
      <div class="flex flex-col">
        <Show when={props.label || props.children}>
          <span class={`text-sm font-500 ${labelTextClass()}`}>
            {props.label || props.children}
          </span>
        </Show>
        <Show when={props.description}>
          <span class={`text-xs mt-0.5 ${descTextClass()}`}>{props.description}</span>
        </Show>
      </div>
    </label>
  )
}
