import { createSignal, Component, JSX, Show } from '../utils/solidCompat';
import { Checkbox } from './Checkbox';

export type ContactCardBadgeTone = 'brand' | 'amber' | 'emerald' | 'gray'

export interface ContactCardCornerBadge {
  label: string
  tone?: ContactCardBadgeTone
}

export interface ContactCardProps {
  /** 头像 URL */
  avatar?: string
  /** 名字/昵称 */
  name: string
  /** 备注信息，展示在名字下方 */
  remark?: string
  /** 左上角常驻状态/类型徽标（例如企微「内部」/「外部」） */
  cornerBadge?: ContactCardCornerBadge | JSX.Element
  /** 是否是群组，用于展示默认头像 */
  isGroup?: boolean
  /** 是否被选中 */
  selected?: boolean
  /** 是否显示 Checkbox 勾选框 */
  showCheckbox?: boolean
  /** Checkbox 改变回调 */
  onCheckboxChange?: (checked: boolean) => void
  /** 卡片点击事件 */
  onClick?: (e: MouseEvent) => void
  /** 底部静态显示的自定义内容（例如状态、标签） */
  footer?: JSX.Element
  /** 鼠标悬浮时才显示的内容（如动作按钮栏） */
  hoverContent?: JSX.Element
  /** 自定义 class */
  class?: string
  /** 是否禁用 */
  disabled?: boolean
  /** 拖拽多选相关的指针事件处理器 */
  onPointerDown?: (e: PointerEvent) => void
  onPointerEnter?: (e: PointerEvent) => void
  /** 是否使用 Glassmorphism 毛玻璃透明卡片模式 */
  glass?: boolean
}

export const ContactCard: Component<ContactCardProps> = (props) => {
  const [hasError, setHasError] = createSignal(false)

  const handleCardClick = (e: MouseEvent) => {
    if (props.disabled) return
    const target = e.target as HTMLElement
    // 阻止点到 Checkbox 或 hover 动作按钮时触发整卡片点击
    if (target.closest('.z-30') || target.closest('.z-20') || target.closest('button') || target.closest('input')) {
      return
    }
    props.onClick?.(e)
  }

  const hasBottomContent = () => Boolean(props.footer || props.hoverContent)

  const cornerBadgeConfig = () => {
    const b = props.cornerBadge
    if (!b || typeof b !== 'object' || !('label' in b)) return null
    return b as ContactCardCornerBadge
  }

  const cornerBadgeToneClass = (tone: ContactCardBadgeTone = 'brand') => {
    if (props.glass) {
      if (tone === 'amber') return 'bg-[rgba(251,191,36,0.2)] text-amber-200 border-[rgba(252,211,77,0.4)]'
      if (tone === 'emerald') return 'bg-[rgba(52,211,153,0.2)] text-emerald-200 border-[rgba(110,231,183,0.4)]'
      if (tone === 'gray') return 'bg-[rgba(255,255,255,0.15)] text-[rgba(255,255,255,0.85)] border-[rgba(255,255,255,0.25)]'
      return 'bg-[rgba(255,255,255,0.2)] text-white border-[rgba(255,255,255,0.3)]'
    }
    if (tone === 'amber') return 'bg-amber-50 text-amber-700 border-amber-200'
    if (tone === 'emerald') return 'bg-emerald-50 text-emerald-700 border-emerald-200'
    if (tone === 'gray') return 'bg-[var(--bg-panel)] text-[var(--text-secondary)] border-[var(--border)]'
    return 'bg-[var(--brand-10)] text-[var(--brand)] border-[rgba(var(--brand-rgb),0.22)]'
  }

  return (
    <div
      onClick={handleCardClick}
      onPointerDown={props.onPointerDown}
      onPointerEnter={props.onPointerEnter}
      class={`group flex flex-col items-center justify-center border rounded-xl p-2.5 shadow-xs relative transition-all duration-200 ease-in-out select-none cursor-pointer w-full h-[88px] ${
        props.disabled
          ? 'opacity-50 cursor-not-allowed border-[var(--border)] bg-[var(--bg-secondary)]'
          : props.glass
            ? (props.selected
                ? 'border-emerald-400 ring-2 ring-[rgba(52,211,153,0.5)] bg-[rgba(16,185,129,0.22)] backdrop-blur-md shadow-md shadow-[rgba(16,185,129,0.25)]'
                : 'border-[rgba(255,255,255,0.14)] bg-[rgba(255,255,255,0.07)] hover:border-[rgba(255,255,255,0.3)] hover:bg-[rgba(255,255,255,0.14)] backdrop-blur-md shadow-xs')
            : (props.selected
                ? 'border-[var(--brand)] ring-1 ring-inset ring-[var(--brand)] bg-[rgba(var(--brand-rgb),0.08)] shadow-xs'
                : 'border-[var(--border-subtle)] hover:border-[var(--brand-20)] hover:bg-[var(--brand-5)] hover:shadow-xs bg-[var(--bg-card)]')
      } ${props.class || ''}`}
    >
      {/* 左上角常驻类型/状态徽标 */}
      <Show when={props.cornerBadge}>
        <div class="absolute top-1.5 left-1.5 z-20 pointer-events-none select-none">
          <Show
            when={cornerBadgeConfig()}
            fallback={props.cornerBadge as JSX.Element}
          >
            {(cfg) => (
              <span
                class={`inline-flex items-center px-1.5 py-[2px] rounded-md border text-[9px] font-semibold leading-none tracking-tight ${cornerBadgeToneClass(cfg().tone)}`}
              >
                {cfg().label}
              </span>
            )}
          </Show>
        </div>
      </Show>

      {/* 右上角 Checkbox */}
      <Show when={props.showCheckbox}>
        <div 
          class="absolute top-2 right-2 z-30 flex items-center justify-center"
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            checked={props.selected}
            glass={props.glass}
            onChange={(checked: boolean) => props.onCheckboxChange?.(checked)}
          />
        </div>
      </Show>

      {/* 头像 + 昵称 + 备注 (上下左右完美居中对称) */}
      <div class="flex flex-col items-center justify-center gap-1 w-full min-w-0">
        <Show when={props.avatar && !hasError()} fallback={
          <div class="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-20 to-brand-10 flex items-center justify-center shrink-0 border border-[var(--brand-20)]">
            <span class={props.isGroup ? "i-carbon-group text-lg text-[var(--brand)]" : "i-carbon-user text-lg text-[var(--brand)]"} />
          </div>
        }>
          <img
            src={props.avatar}
            alt={props.name}
            class="w-9 h-9 rounded-xl object-cover shrink-0 shadow-xs border border-[rgba(0,0,0,0.08)]"
            onError={() => {
              setHasError(true);
            }}
          />
        </Show>

        <div class="flex flex-col items-center justify-center min-w-0 w-full mt-0.5">
          <div
            class={`text-xs font-bold truncate max-w-full text-center px-1 leading-tight ${
              props.glass
                ? 'text-white drop-shadow-sm font-bold'
                : (props.selected ? 'text-[var(--text-primary)] font-extrabold' : 'text-[var(--text-primary)]')
            }`}
            title={props.name}
          >
            {props.name}
          </div>
          
          <Show when={props.remark && props.remark !== props.name}>
            <div
              class={`text-[10px] truncate max-w-full text-center scale-90 leading-tight ${
                props.glass
                  ? (props.selected ? 'text-emerald-400 font-bold drop-shadow-sm' : 'text-[rgba(255,255,255,0.8)] font-medium')
                  : (props.selected ? 'text-[var(--brand)] font-semibold' : 'text-[var(--text-muted)]')
              }`}
              title={props.remark}
            >
              {props.remark}
            </div>
          </Show>
        </div>
      </div>

      {/* 底部联动内容区域 (仅在明确传入 footer 或 hoverContent 时才渲染，避免空占位造成底部偏大) */}
      <Show when={hasBottomContent()}>
        <div class="w-full flex items-center justify-center h-5 overflow-hidden relative mt-1 drag-ignore select-none z-20">
          <Show when={props.footer}>
            <div class="flex items-center justify-center gap-1 text-[9px] text-[var(--text-muted)] scale-90 origin-bottom truncate w-full h-full transition-all duration-200 group-hover:opacity-0 group-hover:scale-95 group-hover:pointer-events-none">
              {props.footer}
            </div>
          </Show>

          <Show when={props.hoverContent}>
            <div 
              class="absolute inset-0 flex items-center justify-center gap-1 opacity-0 pointer-events-none group-hover:pointer-events-auto group-hover:opacity-100 transition-all duration-200 transform translate-y-2 group-hover:translate-y-0"
              onClick={(e) => e.stopPropagation()}
            >
              {props.hoverContent}
            </div>
          </Show>
        </div>
      </Show>
    </div>
  )
}
