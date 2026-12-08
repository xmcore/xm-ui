import { omit, Show, JSX } from '../utils/solidCompat';
/**
 * InlineLoading — 行内加载态（横条 / 圆角块 / 纯排版）
 *
 * 用于列表底部、顶通提示条、无限滚动尾部等，全产品统一转圈与文案层级。
 */

export type InlineLoadingVariant = 'brand' | 'info' | 'neutral'
export type InlineLoadingAppearance = 'strip' | 'card' | 'plain'
export type InlineLoadingLayout = 'inline' | 'stacked'

export interface InlineLoadingProps extends Omit<JSX.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** 主文案 */
  message?: string | JSX.Element
  /** 兼容历史属性 */
  statusText?: string | JSX.Element
  /** 次要说明（小号、次色） */
  description?: string | JSX.Element
  /** 配色：brand 跟随全局品牌色；info 蓝；neutral 灰 */
  variant?: InlineLoadingVariant
  /** strip：顶通横条；card：圆角边框块；plain：无边无底色，仅排版 */
  appearance?: InlineLoadingAppearance
  /** inline：图标与文案横排；stacked：图标在上（适合无限滚动尾部） */
  layout?: InlineLoadingLayout
  /** 缩小留白（列表内嵌） */
  compact?: boolean
  /** 是否显示转圈（默认真） */
  spinning?: boolean
  /** 覆盖左侧/上方转圈图标类名（需自带 animate-spin 如需旋转） */
  iconClass?: string
  /** 右侧区域（如统计数字），与主区两端对齐 */
  extra?: JSX.Element
  /** 主文案是否脉动（强调进行中） */
  pulse?: boolean
}

const shellStrip: Record<InlineLoadingVariant, string> = {
  brand: 'bg-[var(--brand-5)] border-b border-[var(--brand-20)] text-[var(--text-primary)]',
  info: 'bg-[rgba(239,246,255,0.9)] border-b border-[rgba(219,234,254,0.8)] text-blue-900',
  neutral: 'bg-gray-50 border-b border-gray-100 text-gray-800',
}

const shellCard: Record<InlineLoadingVariant, string> = {
  brand: 'bg-[var(--brand-5)] border border-[var(--brand-20)] text-[var(--brand)]',
  info: 'bg-blue-50 border border-blue-100 text-blue-800',
  neutral: 'bg-gray-50 border border-gray-200 text-gray-600',
}

const iconTone: Record<InlineLoadingVariant, string> = {
  brand: 'text-[var(--brand)]',
  info: 'text-blue-600',
  neutral: 'text-gray-500',
}

export function InlineLoading(props: InlineLoadingProps) {
  const others = omit(props, 'message', 'statusText', 'description', 'variant', 'appearance', 'layout', 'compact', 'spinning', 'iconClass', 'extra', 'pulse', 'class')

  const v = () => props.variant ?? 'brand'
  const appearance = () => props.appearance ?? 'card'
  const layout = () => props.layout ?? 'inline'
  const spinning = () => props.spinning !== false
  const effectiveMessage = () => props.message || props.statusText || ''

  const defaultIcon = () => {
    const base = props.iconClass?.trim()
      ? props.iconClass
      : `i-carbon-circle-dash animate-spin ${iconTone[v()]}`
    return base
  }

  const rootClass = () => {
    const a = appearance()
    if (a === 'plain') {
      return layout() === 'stacked'
        ? `w-full flex flex-col items-center justify-center text-center ${props.class || ''}`.trim()
        : `w-full flex flex-row items-center justify-center ${props.class || ''}`.trim()
    }
    if (a === 'strip') {
      return `w-full flex items-center ${props.extra ? 'justify-between' : 'justify-start'} gap-4 px-6 py-3 text-sm ${shellStrip[v()]} ${props.class || ''}`.trim()
    }
    const pad = props.compact ? 'py-2.5 px-3 text-xs' : 'py-3 px-4 text-sm'
    const justify = props.extra ? 'justify-between' : 'justify-center'
    return `w-full flex items-center ${justify} gap-3 rounded-xl ${pad} ${shellCard[v()]} ${props.class || ''}`.trim()
  }

  const mainJustify = () => {
    if (appearance() === 'strip') return 'flex items-center gap-3 min-w-0 flex-1'
    if (appearance() === 'plain') {
      return layout() === 'stacked'
        ? 'flex flex-col items-center gap-2'
        : 'flex flex-row items-center gap-3'
    }
    if (!props.extra) {
      return layout() === 'stacked'
        ? 'flex flex-col items-center justify-center gap-2 w-full text-center'
        : 'flex flex-row items-center justify-center gap-2 w-full flex-wrap'
    }
    return 'flex items-center gap-3 min-w-0 flex-1'
  }

  const iconSize = () => {
    if (layout() === 'stacked') return props.compact ? 'text-xl' : 'text-2xl'
    return props.compact ? 'text-sm' : 'text-base'
  }

  const msgClass = () => {
    const p = props.pulse ? ' animate-pulse' : ''
    if (v() === 'brand') return `font-medium${p}`
    return `font-medium text-[var(--text-primary)]${p}`
  }

  return (
    <div class={rootClass()} {...others}>
      <div class={mainJustify()}>
        <Show when={spinning()}>
          <span class={`${defaultIcon()} shrink-0 ${iconSize()}`} />
        </Show>
        <div class={layout() === 'stacked' ? 'flex flex-col items-center gap-1' : 'min-w-0'}>
          <Show when={effectiveMessage()}>
            <div class={msgClass()}>{effectiveMessage()}</div>
          </Show>
          <Show when={props.description}>
            <div class="text-xs text-[var(--text-secondary)] mt-0.5">{props.description}</div>
          </Show>
        </div>
      </div>
      <Show when={props.extra}>
        <div class="shrink-0">{props.extra}</div>
      </Show>
    </div>
  )
}
