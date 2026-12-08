import { omit, JSX, Show, merge } from '../utils/solidCompat';
import { PatternOverlay } from './PatternOverlay';
/**
 * Card — 卡片容器
 *
 * 语义化的卡片组件，支持 header/body/footer 三段式布局。
 */

/**
 * 根节点 class 已写四周 padding（含 `p-0` / `!p-5` / `sm:p-4`）时，不再给 body 套第二层 padding。
 * 业务侧大量 `<Card class="p-5">` 曾与内部 `p-4` 叠成双层留白，窄屏内容被挤换行。
 */
export function cardRootHasPadding(className: unknown): boolean {
  const text = typeof className === 'string' ? className : ''
  return /(?:^|[\s:])!?p-(?:\d|px|\[)/.test(text)
}

export interface CardProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'title' | 'id'> {
  title?: string | JSX.Element
  description?: string | JSX.Element
  extra?: JSX.Element
  footer?: JSX.Element
  noPadding?: boolean
  /** 紧凑内边距（控制台/数据看板推荐）。默认非 compact 时 body 已比早期 p-6 略收紧。 */
  compact?: boolean
  hoverable?: boolean
  bordered?: boolean
  variant?: 'default' | 'premium' | 'ultra' | 'glass'
  headerIcon?: string
  headerIconColor?: string
  /**
   * 为 false 时根节点不裁切子元素（`overflow: visible`），避免表单项内下拉层被卡片圆角容器裁切。
   * 默认 true 保持原有视觉裁切。
   */
  clipContent?: boolean
}

export function Card(rawProps: CardProps) {
  const props = merge({ bordered: true }, rawProps)
  const others = omit(props, 'title', 'description', 'extra', 'footer', 'noPadding', 'compact', 'hoverable', 'bordered', 'variant', 'headerIcon', 'headerIconColor', 'clipContent', 'class', 'children')

  const clip = () => props.clipContent !== false
  const baseClasses = () =>
    `rounded-xl transition-all duration-300 relative ${clip() ? 'overflow-hidden' : 'overflow-visible'} shadow-[0_1px_3px_rgba(15,23,42,0.025),0_4px_14px_rgba(15,23,42,0.02)]`
  
  const variantClasses = {
    default: "bg-[var(--bg-card,#fff)] border border-[var(--border-subtle,rgba(15,23,42,0.055))]",
    premium: "bg-[var(--bg-card,#fff)] border border-[var(--brand-30,rgba(var(--brand-rgb,37,99,235),0.24))] shadow-[0_8px_24px_-6px_rgba(var(--brand-rgb,37,99,235),0.12)]",
    ultra: "bg-[var(--bg-card,#fff)] border border-[rgba(252,211,77,0.55)] shadow-sm",
    glass: "bg-[var(--bg-card,#fff)] border border-[var(--border-subtle,rgba(15,23,42,0.055))]"
  }

  const hoverClasses = props.hoverable ? (
    props.variant === 'ultra' 
      ? 'hover:-translate-y-0.5 hover:border-amber-400 hover:shadow-md' 
      : props.variant === 'premium'
      ? 'hover:-translate-y-0.5 hover:border-[rgba(var(--brand-rgb),0.3)] hover:shadow-md'
      : 'hover:border-[rgba(var(--brand-rgb),0.3)] hover:shadow-md hover:-translate-y-0.5'
  ) : ''

  const currentVariant = props.variant || 'default'

  const rootPads = () => props.noPadding || cardRootHasPadding(props.class)
  const headerPad = () => (rootPads() ? '' : props.compact ? 'px-3 pt-2.5 pb-2' : 'px-3 pt-3 pb-2 md:px-4 md:pt-4 md:pb-3')
  const bodyPad = () => (rootPads() ? '' : props.compact ? 'p-2.5 md:p-3' : 'p-3 md:p-4')
  const footerPad = () => (rootPads() ? '' : props.compact ? 'px-3 py-2' : 'px-3 py-2.5 md:px-4 md:py-3')

  return (
    <div
      class={`xm-card ${baseClasses()} ${variantClasses[currentVariant]} ${props.bordered ? '' : '!border-none'} ${hoverClasses} ${props.class || ''}`}
      {...others}
    >
      {/* Texture Layers */}
      <Show when={currentVariant === 'premium'}>
        <PatternOverlay pattern="stripes" color="rgba(0,0,0,0.08)" opacity={0.3} class="z-0" />
      </Show>
      
      <Show when={currentVariant === 'ultra'}>
        <PatternOverlay pattern="stripes" color="rgba(245,158,11,0.2)" opacity={0.3} class="z-0" />
      </Show>

      {/* Header */}
      <Show when={props.title || props.description || props.extra}>
        <div class={`${headerPad()} ${!props.noPadding ? 'border-b border-[var(--border-subtle,rgba(15,23,42,0.055))]' : ''}`}>
          <div class="flex items-center justify-between gap-4 relative z-10">
            <div class="flex items-center gap-2.5">
              <Show when={props.headerIcon}>
                <span class={`${props.headerIcon} ${props.headerIconColor || 'text-[var(--brand)]'} text-[22px]`} />
              </Show>
              <div>
                <Show when={props.title}>
                  <div class="text-base font-600 text-[var(--text-primary)]">{props.title}</div>
                </Show>
                <Show when={props.description}>
                  <div class="text-sm mt-0.5 text-[var(--text-secondary)]">{props.description}</div>
                </Show>
              </div>
            </div>
            <Show when={props.extra}><div class="relative z-10">{props.extra}</div></Show>
          </div>
        </div>
      </Show>

      {/* Body */}
      <div class={`relative z-10 ${bodyPad()}`}>{props.children}</div>

      {/* Footer */}
      <Show when={props.footer}>
        <div class={`${footerPad()} rounded-b-xl relative z-10 ${
          currentVariant === 'ultra'
            ? 'border-t border-amber-100 bg-[rgba(254,243,199,0.2)]'
            : currentVariant === 'premium' 
            ? 'border-t border-[var(--border)] bg-[var(--bg-elevated)]' 
            : 'border-t border-[var(--border)] bg-[var(--bg-elevated)]'
        }`}>
          {props.footer}
        </div>
      </Show>
    </div>
  )
}
