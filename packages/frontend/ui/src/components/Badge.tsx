import { Show, type JSX, type ParentProps } from '../utils/solidCompat';
/**
 * Badge -- 徽标/未读数组件
 *
 * 在图标或文字右上角展示数量或红点标记。
 * 用途: 未读邮件数、通知数、消息数等。
 */

export interface BadgeProps extends ParentProps {
  /** 显示的数量, 0 则隐藏 */
  count?: number | string
  /** 最大显示数量, 超过显示 max+ */
  max?: number
  /** 仅显示红点 (忽略 count) */
  dot?: boolean
  /** 徽标颜色 CSS 值 (可选) */
  color?: string
  /** 视觉变体: 'default' | 'glowing' | 'amber' | 'brand' */
  variant?: 'default' | 'glowing' | 'amber' | 'brand'
  /** 是否开启脉冲动画 */
  pulse?: boolean
  /** 状态点模式 (此模式下不作为包裹器，变成带文字的行内圆点) */
  status?: 'success' | 'error' | 'default' | 'processing' | 'warning'
  /** 状态模式的尾随文本 */
  text?: string | JSX.Element
  /** 自定义类名 */
  class?: string
}

export function Badge(props: BadgeProps) {
  const statusColorObj = {
    success: 'var(--xm-success, #22c55e)',
    error: 'var(--xm-danger, #ef4444)',
    default: 'var(--xm-text-placeholder, #d1d5db)',
    processing: 'var(--product-brand, #1296DB)',
    warning: 'var(--xm-warning, #f59e0b)'
  }

  const getStatusColor = () => props.color || (props.status ? statusColorObj[props.status as keyof typeof statusColorObj] : '')

  const max = () => props.max ?? 99
  const displayCount = () => {
    const c = props.count ?? 0
    if (typeof c === 'string') return c;
    if (c <= 0) return ''
    return c > max() ? `${max()}+` : `${c}`
  }
  const visible = () => props.dot || (typeof props.count === 'string' ? props.count.length > 0 : (props.count ?? 0) > 0)
  
  const getBackgroundColor = () => {
    if (props.color) return props.color
    switch (props.variant) {
      case 'amber': return 'linear-gradient(135deg, #FFD000 0%, #FF8A00 100%)'
      case 'brand': return 'var(--product-brand, #1296DB)'
      case 'glowing': return 'linear-gradient(135deg, #FF3D68 0%, #FF7F50 100%)'
      default: return 'var(--xm-danger, #ef4444)'
    }
  }

  return (
    <Show
      when={!props.status}
      fallback={
        <span class={`inline-flex items-center gap-1.5 ${props.class || ''}`}>
          <span class="relative flex h-[8px] w-[8px]">
            <Show when={props.status === 'processing' || props.pulse}>
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ background: getStatusColor() }} />
            </Show>
            <span class="relative inline-flex rounded-full h-[8px] w-[8px]" style={{ background: getStatusColor() }} />
          </span>
          <Show when={props.text}>
            <span class="text-[13px] text-[var(--text-secondary)] leading-none">{props.text}</span>
          </Show>
        </span>
      }
    >
      <div
        class={`xm-badge-wrapper ${props.class ?? ''}`}
        style={{ position: 'relative', display: 'inline-flex' }}
      >
        {props.children}
        <Show when={visible()}>
          <span
            class={`xm-badge ${props.pulse ? '' : ''}`}
            style={{
              position: 'absolute',
              top: '-8px',
              right: '-8px',
              'min-width': props.dot ? '8px' : '20px',
              height: props.dot ? '8px' : '20px',
              'border-radius': '10px',
              background: getBackgroundColor(),
              color: '#fff',
              'font-size': '11px',
              'font-weight': '900',
              'line-height': props.dot ? '0' : '20px',
              'text-align': 'center',
              padding: props.dot ? '0' : '0 6px',
              'box-shadow': props.variant === 'glowing' 
                 ? '0 4px 14px 0 var(--xm-danger-glow, rgba(239,68,68,0.39)), 0 0 0 2px var(--bg-primary, #fff)' 
                 : props.variant === 'amber'
                 ? '0 4px 14px 0 rgba(245,158,11,0.39), 0 0 0 2px var(--bg-primary, #fff)'
                 : '0 0 0 2px var(--bg-primary, #fff)',
              'border': '0.5px solid rgba(255, 255, 255, 0.4)',
              'pointer-events': 'none',
              'z-index': '1',
              'white-space': 'nowrap'
            }}
          >
            {props.dot ? '' : displayCount()}
          </span>
        </Show>
      </div>
    </Show>
  )
}
