import { omit, JSX, Show } from '../utils/solidCompat';
/**
 * Tag — 规范化全生态微标签零件
 * 严格保持上下左右内边距匀称对齐，杜绝高度撑大与变形
 */

export type TagType = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'brand' | 'primary' | 'ghost' | 'gold' | 'amber'
export type TagVariant = 'subtle' | 'solid' | 'outline'
export type TagSize = 'xs' | 'sm' | 'md' | 'small' | 'medium' | 'mini' | 'large'
export type TagShape = 'rounded' | 'pill'

export interface TagProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  type?: TagType
  variant?: TagVariant | TagType
  size?: TagSize
  shape?: TagShape
  round?: boolean
  dot?: boolean
  pulse?: boolean
  /** 图标类名（UnoCSS 图标，如 i-carbon-star） */
  icon?: string
  /** 图标相对文字的位置 */
  iconPosition?: 'left' | 'right'
  /** 快捷文本内容（优先渲染 children） */
  text?: string
  closable?: boolean
  onClose?: (e: MouseEvent) => void
}

const colorMap: Record<string, { bg: string; text: string; border: string }> = {
  default: { bg: 'rgba(128, 128, 128, 0.1)', text: 'var(--text-secondary, #4b5563)', border: 'var(--border, #e5e7eb)' },
  ghost:   { bg: 'transparent', text: 'var(--text-secondary, #4b5563)', border: 'var(--border, #e5e7eb)' },
  success: { bg: 'rgba(16, 185, 129, 0.08)', text: '#059669', border: 'rgba(16, 185, 129, 0.3)' },
  warning: { bg: 'rgba(245, 158, 11, 0.08)', text: '#b45309', border: 'rgba(245, 158, 11, 0.35)' },
  gold:    { bg: 'rgba(245, 158, 11, 0.12)', text: '#92400e', border: 'rgba(245, 158, 11, 0.4)' },
  amber:   { bg: 'rgba(245, 158, 11, 0.12)', text: '#92400e', border: 'rgba(245, 158, 11, 0.4)' },
  danger:  { bg: 'rgba(239, 68, 68, 0.08)', text: '#dc2626', border: 'rgba(239, 68, 68, 0.3)' },
  info:    { bg: 'rgba(59, 130, 246, 0.08)', text: '#2563eb', border: 'rgba(59, 130, 246, 0.3)' },
  brand:   { bg: 'rgba(var(--brand-rgb, 2, 136, 209), 0.08)', text: 'var(--brand, #0288D1)', border: 'rgba(var(--brand-rgb, 2, 136, 209), 0.3)' },
  primary: { bg: 'rgba(var(--brand-rgb, 2, 136, 209), 0.08)', text: 'var(--brand, #0288D1)', border: 'rgba(var(--brand-rgb, 2, 136, 209), 0.3)' },
}

const sizeClasses: Record<'xs' | 'sm' | 'md', string> = {
  xs: 'h-[18px] min-h-[18px] max-h-[18px] text-[10px] leading-none',
  sm: 'h-[20px] min-h-[20px] max-h-[20px] text-[11px] leading-none',
  md: 'h-[24px] min-h-[24px] max-h-[24px] text-xs leading-none',
}

const paddingClasses: Record<'xs' | 'sm' | 'md', { default: string; pill: string }> = {
  xs: { default: 'px-1.5', pill: 'px-2' },
  sm: { default: 'px-2', pill: 'px-2.5' },
  md: { default: 'px-2.5', pill: 'px-3' },
}

export function Tag(props: TagProps) {
  const others = omit(props, 'type', 'variant', 'size', 'shape', 'round', 'dot', 'pulse', 'icon', 'iconPosition', 'text', 'closable', 'onClose', 'class', 'children', 'style')
  
  // 尺寸归一化：支持 'small' / 'mini' / 'medium' 等别名，默认 fallback 到 'sm'
  const normalizedSize = (): 'xs' | 'sm' | 'md' => {
    const s = props.size as string | undefined
    if (s === 'xs' || s === 'mini') return 'xs'
    if (s === 'md' || s === 'medium' || s === 'large') return 'md'
    return 'sm'
  }

  // 类型归一化：兼容将颜色传给 variant 的情况（如 variant="success"）
  const type = (): TagType => {
    if (props.type && props.type in colorMap) return props.type
    if (props.variant && (props.variant as string) in colorMap) {
      return props.variant as TagType
    }
    return 'default'
  }

  const variant = (): TagVariant => {
    if (props.variant === 'solid' || props.variant === 'outline' || props.variant === 'subtle') {
      return props.variant
    }
    return type() === 'ghost' ? 'outline' : 'subtle'
  }

  const isPill = () => props.shape === 'pill' || Boolean(props.round)
  const isOutline = () => variant() === 'outline' || type() === 'ghost'
  const c = () => colorMap[type()] || colorMap['default']

  const styles = (): JSX.CSSProperties => {
    const colors = c()
    const base: JSX.CSSProperties = {
      display: 'inline-flex',
      'align-items': 'center',
      'justify-content': 'center',
      'white-space': 'nowrap',
      'flex-shrink': 0,
      width: 'fit-content',
      'max-width': '100%',
      'box-sizing': 'border-box',
    }
    const customStyle = typeof props.style === 'object' ? (props.style as JSX.CSSProperties) : {}

    if (variant() === 'solid' && type() !== 'default')
      return { ...base, background: colors.border, color: '#fff', ...customStyle }
    if (isOutline())
      return { ...base, color: colors.text, 'border-color': colors.border, background: colors.bg, ...customStyle }
    return { ...base, background: colors.bg, color: colors.text, ...customStyle }
  }

  const padding = () => paddingClasses[normalizedSize()] || paddingClasses['sm']
  const sizeCls = () => sizeClasses[normalizedSize()] || sizeClasses['sm']

  return (
    <span
      class={`inline-flex items-center justify-center gap-1 ${isPill() ? `rounded-full ${padding().pill}` : `rounded ${padding().default}`} font-medium whitespace-nowrap transition-colors shrink-0 w-fit select-none ${sizeCls()} ${isOutline() ? 'border' : ''} ${props.class || ''}`}
      style={styles()}
      {...others}
    >
      <Show when={props.dot}>
        <span
          class={`w-1.5 h-1.5 rounded-full shrink-0 ${props.pulse !== false ? 'animate-pulse' : ''}`}
          style={{ 'background-color': c().text }}
        />
      </Show>
      <Show when={props.icon && props.iconPosition !== 'right'}>
        <span class={`${props.icon} text-[11px] shrink-0`} aria-hidden="true" />
      </Show>
      {props.children ?? props.text}
      <Show when={props.icon && props.iconPosition === 'right'}>
        <span class={`${props.icon} text-[11px] shrink-0`} aria-hidden="true" />
      </Show>
      <Show when={props.closable}>
        <button
          type="button"
          class="w-3.5 h-3.5 rounded-full xm-center hover:bg-[rgba(0,0,0,0.1)] transition-colors ml-0.5 shrink-0"
          onClick={(e) => { e.stopPropagation(); props.onClose?.(e) }}
        >
          <span class="i-carbon-close text-[10px]" />
        </button>
      </Show>
    </span>
  )
}
