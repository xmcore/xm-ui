import { omit, Show, JSX } from '../utils/solidCompat';
export type ResultStatus = 'success' | 'error' | 'info' | 'warning' | '404' | '403' | '500'

export interface ResultProps {
  status?: ResultStatus
  title: string | JSX.Element
  subTitle?: string | JSX.Element
  extra?: string | JSX.Element
  icon?: string | JSX.Element
  class?: string
}

export function Result(props: ResultProps) {

  const status = () => props.status || 'info'

  // 自定义内置状态图标与颜色
  const getIconConfig = () => {
    switch (status()) {
      case 'success':
        return {
          iconClass: 'i-carbon-checkmark-filled text-[var(--brand)]',
          color: 'var(--brand)'
        }
      case 'error':
        return {
          iconClass: 'i-carbon-close-filled text-danger',
          color: 'var(--danger, #ef4444)'
        }
      case 'warning':
        return {
          iconClass: 'i-carbon-warning-filled text-warning',
          color: 'var(--warning, #f59e0b)'
        }
      case '404':
        return {
          iconClass: 'i-carbon-query text-indigo-500',
          color: '#6366f1'
        }
      case '403':
        return {
          iconClass: 'i-carbon-locked text-red-500',
          color: '#ef4444'
        }
      case '500':
        return {
          iconClass: 'i-carbon-settings-adjust text-orange-500',
          color: '#f97316'
        }
      default: // info
        return {
          iconClass: 'i-carbon-information-filled text-[var(--brand)]',
          color: 'var(--brand)'
        }
    }
  }

  return (
    <div class={`flex flex-col items-center justify-center text-center p-8 select-none ${props.class || ''}`}>
      {/* 图标区 */}
      <div class="mb-5 flex items-center justify-center">
        <Show
          when={props.icon}
          fallback={
            <div
              class={`${getIconConfig().iconClass} w-16 h-16 animate-bounce`}
              style={{ color: getIconConfig().color }}
            />
          }
        >
          {typeof props.icon === 'string' ? (
            <div class={`${props.icon} w-16 h-16`} />
          ) : (
            props.icon
          )}
        </Show>
      </div>

      {/* 标题 */}
      <h1 class="text-xl font-bold text-[var(--text-primary)] mb-2 leading-snug">
        {props.title}
      </h1>

      {/* 副标题 */}
      <Show when={props.subTitle}>
        <p class="text-sm text-[var(--text-secondary)] mb-6 max-w-md leading-relaxed">
          {props.subTitle}
        </p>
      </Show>

      {/* 操作按钮区 */}
      <Show when={props.extra}>
        <div class="flex items-center gap-3">
          {props.extra}
        </div>
      </Show>
    </div>
  )
}
