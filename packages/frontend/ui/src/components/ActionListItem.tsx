import { Show, type JSX } from '../utils/solidCompat';
/**
 * ActionListItem — 可点击操作行（管理入口、设置项列表），与 Card 系配合使用
 */

export interface ActionListItemProps {
  /** Unocss Carbon 类名，如 i-carbon-enterprise */
  icon: string
  title: string
  description?: string
  /** 右侧图标本体类名，默认 i-carbon-chevron-right；外链可传 i-carbon-launch */
  trailIconClass?: string
  onClick?: (e: MouseEvent) => void
  class?: string
  /** 子节点：扩展尾部区域（在 trail 左侧） */
  children?: JSX.Element
}

export function ActionListItem(props: ActionListItemProps) {
  const trail = () => props.trailIconClass || 'i-carbon-chevron-right'
  return (
    <button
      type="button"
      class={`w-full flex items-start gap-3 px-4 py-3.5 rounded-xl border border-[var(--border,#e5e7eb)] bg-[var(--bg-elevated,#fff)] text-left hover:bg-[var(--bg-hover)] hover:border-[var(--border-active,#d1d5db)] active:scale-[0.99] transition-colors :bg-[rgba(255,255,255,0.05)] ${props.class ?? ''}`}
      onClick={props.onClick}
    >
      <span class={`${props.icon} text-lg shrink-0 text-[var(--brand)] mt-0.5`} />
      <div class="flex-1 min-w-0 text-left">
        <div class="text-sm font-bold text-[var(--text-primary)]">{props.title}</div>
        <Show when={props.description}>
          <div class="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">{props.description}</div>
        </Show>
      </div>
      {props.children}
      <span class={`shrink-0 mt-0.5 text-sm text-[var(--text-muted)] ${trail()}`} />
    </button>
  )
}
