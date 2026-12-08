import { omit, createMemo, For, Show, type JSX } from '../utils/solidCompat';
/**
 * RadioGroup — 单选组
 *
 * 三种风格: default(经典圆点) / card(卡片) / pills(胶囊)
 */

export interface RadioOption {
  label: string | JSX.Element
  value: string | number
  description?: string | JSX.Element
}

export interface RadioGroupProps {
  options: RadioOption[]
  value?: string | number
  onChange?: (value: string | number) => void
  variant?: 'default' | 'card' | 'pills'
  disabled?: boolean
  class?: string
}

export function RadioGroup(props: RadioGroupProps) {
  
  const name = `xm-radio-${Math.random().toString(36).slice(2, 9)}`

  const isCard = () => props.variant === 'card'
  const isPills = () => props.variant === 'pills'
  const validOptions = createMemo(() => (props.options || []).filter(Boolean))

  return (
    <div
      class={`flex flex-wrap gap-3 ${isPills() ? 'bg-[var(--bg-deep,#f3f4f6)] p-1 rounded-xl inline-flex' : ''} ${props.class || ''}`}
    >
      <For each={validOptions()} keyed={(opt) => opt.value}>
        {(opt) => {
          const checked = createMemo(() => props.value === opt().value);
          return (
            <label
              class={`relative select-none transition-all duration-200
                ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                ${isCard() ? `
                  flex-1 min-w-[120px] p-4 border rounded-xl flex flex-col items-center text-center gap-2
                  ${checked()
                    ? 'border-[var(--brand)] bg-[var(--brand-5)] ring-1 ring-inset ring-[var(--brand)] text-[var(--brand)]'
                    : 'border-[var(--border,#e5e7eb)] bg-[var(--bg-card,#fff)] text-[var(--text-secondary)] hover:border-[rgba(var(--brand-rgb),0.4)]'
                  }
                ` : isPills() ? `
                  flex-1 px-4 py-2 rounded-lg text-center text-sm font-500
                  ${checked()
                    ? 'bg-[var(--bg-card,#fff)] text-[var(--text-primary)] shadow-sm'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }
                ` : `
                  flex items-center gap-2 text-sm text-[var(--text-primary)]
                `}
              `}
            >
              <input
                type="radio"
                name={name}
                value={opt().value}
                checked={checked()}
                disabled={props.disabled}
                class={isCard() || isPills() ? 'hidden' : 'sr-only'}
                onChange={() => !props.disabled && props.onChange?.(opt().value)}
              />
              <Show when={!isCard() && !isPills()}>
                <div 
                  class={`flex-shrink-0 w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center transition-all duration-200
                    ${checked() 
                      ? 'border-[var(--brand)] bg-white shadow-[0_0_6px_var(--brand-glow)] ring-2 ring-[rgba(var(--brand-rgb),0.10)]' 
                      : 'border-[var(--border)] bg-[var(--bg-input,#fff)] hover:border-[rgba(var(--brand-rgb),0.60)]'
                    }
                  `}
                >
                  <div 
                    class={`w-2 h-2 rounded-full bg-[var(--brand)] transition-all duration-200
                      ${checked() ? 'scale-100' : 'scale-0'}
                    `}
                  />
                </div>
              </Show>
              <div class="flex flex-col">
                <span class={isCard() ? 'font-600' : ''}>{opt().label}</span>
                <Show when={opt().description && isCard()}>
                  <span class="text-xs text-[var(--text-muted)] mt-1 font-normal">{opt().description}</span>
                </Show>
              </div>
            </label>
          )
        }}
      </For>
    </div>
  )
}
