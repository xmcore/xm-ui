/**
 * SubPageHeader.tsx — 全生态通用二级页面/详情页顶栏
 * 
 * 遵循设计准则与死锁铁律：
 * - 单一纯净浅色白底 (#ffffff)，边框 border-[var(--border)]
 * - 紧凑返回导航：左侧返回箭头 + 紧随标题 + 统计徽标/副标题
 * - 右侧插槽 actions 统一容纳功能操作（如纯图标按钮）
 * - 刘海由外壳统一让出。壳外单独使用时才吃 --xm-safe-top。
 * - 单文件严格 ≤ 300 行，零 CSS 斜杠透明度
 */
import { Show, type JSX } from '../utils/solidCompat'

export interface SubPageHeaderProps {
  /** 标题文本或自定义元素 */
  title: JSX.Element
  /** 可选统计数字或徽标内容，如 3 或 "3" */
  count?: number | string
  /** 统计徽标样式类型，默认 'brand' */
  countType?: 'brand' | 'danger' | 'muted' | 'success'
  /** 可选副标题或补充说明文本 */
  subtitle?: JSX.Element
  /** 返回按钮点击回调；若未传，默认触发 window.history.back() */
  onBack?: () => void
  /** 返回按钮气泡提示，默认 '返回' */
  backTooltip?: string
  /** 是否隐藏返回按钮，默认 false */
  hideBack?: boolean
  /** 右侧操作区插槽（纯图标操作按钮、辅助工具等） */
  actions?: JSX.Element
  children?: JSX.Element
  /** 外部额外注入的 class */
  class?: string
  /** 是否需要吸顶，默认 true */
  sticky?: boolean
}

export function SubPageHeader(props: SubPageHeaderProps) {
  const handleBack = () => {
    if (props.onBack) {
      props.onBack()
    } else if (typeof window !== 'undefined' && window.history.length > 1) {
      window.history.back()
    }
  }

  const countBadgeClass = () => {
    switch (props.countType) {
      case 'danger':
        return 'bg-[rgba(239,68,68,0.1)] text-[#ef4444]'
      case 'success':
        return 'bg-[rgba(16,185,129,0.1)] text-[#10b981]'
      case 'muted':
        return 'bg-[rgba(0,0,0,0.05)] text-[var(--text-muted)]'
      case 'brand':
      default:
        return 'bg-[var(--brand-10)] text-[var(--brand)] font-mono border border-[rgba(var(--brand-rgb,16,185,129),0.2)]'
    }
  }

  return (
    <header
      class={`w-full bg-[#ffffff] border-b border-[var(--border)] px-4 sm:px-6 flex items-center justify-between z-20 shrink-0 select-none ${
        props.sticky !== false ? 'sticky top-0' : ''
      } ${props.class || ''}`}
      style={{
        "min-height": "calc(3.5rem + var(--xm-page-safe-top, var(--xm-safe-top, env(safe-area-inset-top, 0px))))",
        "padding-top": "var(--xm-page-safe-top, var(--xm-safe-top, env(safe-area-inset-top, 0px)))",
      }}
    >
      {/* ═══ 左侧：返回按钮 + 标题 + 统计/副标 ═══ */}
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <Show when={!props.hideBack}>
          <button
            type="button"
            onClick={handleBack}
            class="w-8 h-8 rounded-xl flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--brand)] hover:bg-[rgba(var(--brand-rgb),0.08)] active:scale-95 transition-all cursor-pointer shrink-0 border border-transparent hover:border-[var(--border)]"
            title={props.backTooltip || '返回'}
            aria-label={props.backTooltip || '返回'}
          >
            <span class="i-carbon-arrow-left text-lg" />
          </button>
        </Show>

        <div class="flex items-center gap-2 min-w-0">
          <h1 class="text-base font-bold text-[var(--text-primary)] truncate m-0 leading-tight">
            {props.title}
          </h1>

          <Show when={props.count !== undefined && props.count !== null && props.count !== ''}>
            <span class={`text-xs font-semibold px-2 py-0.5 rounded-full ${countBadgeClass()} shrink-0 leading-none`}>
              {props.count}
            </span>
          </Show>

          <Show when={props.subtitle}>
            <span class="text-xs text-[var(--text-muted)] truncate hidden sm:inline-block font-normal">
              {props.subtitle}
            </span>
          </Show>
        </div>
      </div>

      {/* ═══ 右侧：操作区。移动端表格的搜索/筛选会挂到 data-xm-header-actions ═══ */}
      <div class="flex items-center gap-1 shrink-0" data-xm-header-actions>
        {props.actions || props.children}
      </div>
    </header>
  )
}
