import { createSignal, createMemo, omit, JSX, Show } from '../utils/solidCompat';
/**
 * Alert — 警告提示
 *
 * 4 种类型: success / info / warning / error
 */

export type AlertType = 'success' | 'info' | 'warning' | 'error'

export interface AlertProps extends JSX.HTMLAttributes<HTMLDivElement> {
  type?: AlertType
  message: string | JSX.Element
  description?: string | JSX.Element
  showIcon?: boolean
  closable?: boolean
  onClose?: () => void
}

export function Alert(props: AlertProps) {
  const others = omit(props, 'type', 'message', 'description', 'showIcon', 'closable', 'onClose', 'class')
  const [closed, setClosed] = createSignal(false)

  const isDark = () => typeof document !== 'undefined' && document.documentElement.classList.contains('dark')

  const config = createMemo(() => {
    let type = props.type || 'info'
    if (type === ('warn' as any)) {
      type = 'warning'
    }
    if (isDark()) {
      const darkMap: Record<string, any> = {
        success: { bg: 'var(--brand-10, rgba(var(--brand-rgb, 18, 150, 219), 0.1))', border: 'var(--brand, #1296db)', text: 'var(--brand, #1296db)', icon: 'i-carbon-checkmark-filled' },
        error:   { bg: 'rgba(239, 68, 68, 0.1)', border: '#ef4444', text: '#ef4444', icon: 'i-carbon-close-filled' },
        warning: { bg: 'rgba(245, 158, 11, 0.1)', border: '#f59e0b', text: '#f59e0b', icon: 'i-carbon-warning-filled' },
        info:    { bg: 'var(--brand-10, rgba(18, 150, 219, 0.1))', border: 'var(--brand, #1296db)', text: 'var(--brand, #1296db)', icon: 'i-carbon-information-filled' },
      }
      return darkMap[type] || darkMap.info
    }
    const lightMap: Record<string, any> = {
      success: { bg: 'var(--brand-10, var(--brand-5, #f0f8ff))', border: 'var(--brand, #1296db)', text: 'var(--brand, #1296db)', icon: 'i-carbon-checkmark-filled' },
      error:   { bg: '#fef2f2', border: '#dc2626', text: '#dc2626', icon: 'i-carbon-close-filled' },
      warning: { bg: '#fffbeb', border: '#d97706', text: '#d97706', icon: 'i-carbon-warning-filled' },
      info:    { bg: 'var(--brand-5, #f0f8ff)', border: 'var(--brand, #1296db)', text: 'var(--brand, #1296db)', icon: 'i-carbon-information-filled' },
    }
    return lightMap[type] || lightMap.info
  })

  return (
    <Show when={!closed()}>
      <div
        class={`flex items-start gap-3 p-4 rounded-xl border animate-fade-in ${props.class || ''}`}
        style={{ background: config().bg, 'border-color': `color-mix(in srgb, ${config().border} 25%, transparent)` }}
        {...others}
      >
        <Show when={props.showIcon !== false}>
          <span class={`${config().icon} text-lg shrink-0 mt-0.5`} style={{ color: config().text }} />
        </Show>
        <div class="flex-1 flex flex-col">
          <div class="text-sm font-600" style={{ color: config().text }}>{props.message}</div>
          <Show when={props.description}>
            <div class="text-sm mt-1 text-[var(--text-secondary)]">{props.description}</div>
          </Show>
        </div>
        <Show when={props.closable}>
          <button
            type="button"
            onClick={() => { setClosed(true); props.onClose?.() }}
            class="w-6 h-6 shrink-0 xm-center rounded-full hover:bg-[rgba(0,0,0,0.1)] transition-colors cursor-pointer border-none bg-transparent"
          >
            <span class="i-carbon-close text-sm" style={{ color: config().text }} />
          </button>
        </Show>
      </div>
    </Show>
  )
}
