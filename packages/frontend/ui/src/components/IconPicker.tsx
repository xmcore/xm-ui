import { onCleanup, createSignal, on, onSettled, JSX, Show, For, Portal, createEffect, omit } from '../utils/solidCompat';
import { xmZVar } from '@xmcore/tokens';
export interface IconPickerProps {
  value?: string
  onChange?: (value: string) => void
  disabled?: boolean
  class?: string
  size?: 'sm' | 'md' | 'lg'
  placeholder?: string
  clearable?: boolean
}

const COMMON_ICONS = [
  'i-carbon-add', 'i-carbon-trash-can', 'i-carbon-edit', 'i-carbon-copy',
  'i-carbon-settings', 'i-carbon-user', 'i-carbon-search', 'i-carbon-notification',
  'i-carbon-home', 'i-carbon-menu', 'i-carbon-close', 'i-carbon-checkmark',
  'i-carbon-warning', 'i-carbon-information', 'i-carbon-help', 'i-carbon-time',
  'i-carbon-favorite', 'i-carbon-star', 'i-carbon-document', 'i-carbon-folder',
  'i-carbon-image', 'i-carbon-video', 'i-carbon-volume-up', 'i-carbon-phone',
  'i-carbon-email', 'i-carbon-chat', 'i-carbon-send', 'i-carbon-share',
  'i-carbon-link', 'i-carbon-download', 'i-carbon-upload', 'i-carbon-refresh',
  'i-carbon-power', 'i-carbon-lock', 'i-carbon-unlock', 'i-carbon-view',
  'i-carbon-view-off', 'i-carbon-play', 'i-carbon-pause', 'i-carbon-stop',
  'i-carbon-apps', 'i-carbon-dashboard', 'i-carbon-data-base', 'i-carbon-chart-line',
  'i-carbon-location', 'i-carbon-map', 'i-carbon-shopping-cart', 'i-carbon-wallet'
]

export function IconPicker(props: IconPickerProps) {
  const [open, setOpen] = createSignal(false)
  const [popoverPos, setPopoverPos] = createSignal({ top: 0, left: 0, width: 280 })
  let ref: HTMLDivElement | undefined
  let dropdownRef: HTMLDivElement | undefined

  function updateDropdownPosition() {
    if (!ref) return
    const r = ref.getBoundingClientRect()
    const gap = 4
    const dropdownHeight = dropdownRef?.offsetHeight || 200
    const spaceBelow = window.innerHeight - r.bottom
    const spaceAbove = r.top
    const shouldShowUp = spaceBelow < dropdownHeight + 20 && spaceAbove > spaceBelow

    let left = r.left
    const dropdownWidth = 280
    if (left + dropdownWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - dropdownWidth - 12)
    }

    setPopoverPos({
      top: shouldShowUp ? (r.top - dropdownHeight - gap) : (r.bottom + gap),
      left: left,
      width: dropdownWidth,
    })
  }

  const handleClickOutside = (e: MouseEvent) => {
    const t = e.target as Node
    if (ref?.contains(t)) return
    if (dropdownRef?.contains(t)) return
    setOpen(false)
  }

  onSettled(() => document.addEventListener('mousedown', handleClickOutside, true))
  onCleanup(() => document.removeEventListener('mousedown', handleClickOutside, true))

  createEffect(
  open,
  (is) => {
      if (!is) return
      updateDropdownPosition()
      requestAnimationFrame(() => updateDropdownPosition())
      const onReposition = () => updateDropdownPosition()
      window.addEventListener('scroll', onReposition, true)
      window.addEventListener('resize', onReposition)
      return () => {
        window.removeEventListener('scroll', onReposition, true)
        window.removeEventListener('resize', onReposition)
      }
    }
)

  return (
    <div ref={ref} class={`relative min-w-0 ${props.class || ''}`}>
      <button
        type="button"
        class={[
          'w-full min-w-0 flex items-center justify-between px-3 text-[13px] font-medium border border-[var(--border)] rounded-[10px] bg-[var(--bg-input,var(--bg-card,#fff))] text-[var(--text-primary)] cursor-pointer outline-none box-border hover:border-[var(--border-active,var(--border))] hover:bg-[var(--bg-hover)] transition-colors',
          {
            'opacity-50': !!props.disabled,
            'cursor-not-allowed': !!props.disabled,
            'border-[var(--product-brand,#1296DB)]': open(),
            'shadow-[0_0_0_1px_var(--product-brand,#1296DB)]': open(),
            'h-8': props.size === 'sm' || !props.size,
            'h-10': props.size === 'md',
            'text-[14px]': props.size === 'md',
            'rounded-xl': props.size === 'md',
            'h-12': props.size === 'lg',
            'text-[15px]': props.size === 'lg',
            'rounded-2xl': props.size === 'lg',
          }
        ]}
        disabled={props.disabled}
        onClick={() => !props.disabled && setOpen((v) => !v)}
      >
        <div class="flex items-center gap-2 overflow-hidden flex-1 mr-1.5">
          <Show when={props.value} fallback={
            <span class="text-[var(--text-muted)] truncate">{props.placeholder || '选择图标'}</span>
          }>
            <span class={`${props.value} flex-shrink-0 text-base`} />
            <span class="text-[var(--text-primary)] truncate font-mono text-[10px] opacity-70">{props.value}</span>
          </Show>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <Show when={(props.clearable ?? true) && props.value && !props.disabled}>
            <button
              type="button"
              class="p-0.5 hover:bg-[var(--bg-hover)] rounded-full transition-colors flex items-center justify-center"
              onClick={(e) => {
                e.stopPropagation()
                props.onChange?.('')
              }}
              title="清除选择"
            >
              <span class="i-carbon-close text-[16px] text-[var(--text-muted)] hover:text-[var(--text-primary)]" />
            </button>
          </Show>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            style={{
              transform: open() ? 'rotate(180deg)' : 'rotate(0deg)',
              transition: 'transform 0.2s ease',
            }}
          >
            <path
              d="M2.5 4.5L6 8L9.5 4.5"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </div>
      </button>

      <Show when={open()}>
        <Portal>
          <div
            ref={(el) => {
              dropdownRef = el
            }}
            class="pointer-events-auto shadow-[var(--shadow-lg)] border border-[var(--border)] rounded-xl bg-[var(--bg-elevated)] overflow-hidden"
            style={{
              position: 'fixed',
              top: `${popoverPos().top}px`,
              left: `${popoverPos().left}px`,
              width: `${popoverPos().width}px`,
              'z-index': typeof xmZVar === 'function' ? xmZVar('dropdown') : 1000,
              animation: 'xm-select-fade-in 0.15s ease-out'
            }}
          >
            <div class="p-2 grid grid-cols-6 gap-1 max-h-[240px] overflow-y-auto">
              <For keyed={false} each={COMMON_ICONS}>
                {(icon) => (
                  <button
                    type="button"
                    class={[
                      'h-9 rounded-lg flex items-center justify-center transition-colors hover:bg-[var(--bg-hover)]',
                      {
                        'bg-[rgba(18,150,219,0.1)]': icon() === props.value,
                        'text-[var(--product-brand,#1296DB)]': icon() === props.value,
                        'text-[var(--text-primary)]': icon() !== props.value,
                      }
                    ]}
                    title={icon()}
                    onClick={() => {
                      props.onChange?.(icon)
                      setOpen(false)
                    }}
                  >
                    <span class={`${icon()} text-lg`} />
                  </button>
                )}
              </For>
            </div>
          </div>
        </Portal>
      </Show>
    </div>
  )
}
