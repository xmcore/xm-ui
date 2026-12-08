import { omit, JSX, Show } from '../utils/solidCompat';
import { Avatar } from './Avatar';
export interface UserChipProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 头像图片 URL */
  avatar?: string
  /** 姓名/昵称 */
  name: string
  /** 尺寸档位：预设或像素数 */
  size?: 'xs' | 'sm' | 'md' | 'lg' | number
  /** 头像形状 */
  shape?: 'circle' | 'square'
  /** 是否处于选中/激活状态 */
  active?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 是否显示在线状态点 */
  showStatus?: boolean
  /** 在线状态 */
  online?: boolean
  /** 是否 Pro 会员 */
  isPro?: boolean
  /** 附加辅助信息（如部门、ID） */
  meta?: string | JSX.Element
  /** 是否在选中状态时在右侧展示勾选标记，默认 true */
  showCheck?: boolean
}

export function UserChip(props: UserChipProps) {
  const others = omit(props, 'avatar', 'name', 'size', 'shape', 'active', 'disabled', 'showStatus', 'online', 'isPro', 'meta', 'showCheck', 'class')

  const showCheckIndicator = () => props.showCheck !== false

  const avatarSize = () => {
    if (props.size === 'xs') return 20
    if (props.size === 'sm') return 28
    if (props.size === 'lg') return 48
    if (typeof props.size === 'number') return Math.max(16, props.size - 8)
    return 36 // md default
  }

  return (
    <div
      class={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border transition-all duration-200 select-none ${
        props.disabled
          ? 'opacity-50 cursor-not-allowed border-[var(--border)] bg-[var(--bg-secondary)]'
          : 'cursor-pointer'
      } ${
        props.active
          ? 'border-[var(--brand)] bg-[var(--brand-5)] text-[var(--brand)] shadow-sm shadow-[rgba(var(--brand-rgb),0.05)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-card)] hover:border-[rgba(var(--brand-rgb),0.4)] hover:bg-[var(--bg-secondary)]'
      } ${props.class || ''}`}
      {...others}
    >
      <Avatar
        src={props.avatar}
        name={props.name}
        size={avatarSize()}
        shape={props.shape || 'circle'}
        showStatus={props.showStatus}
        online={props.online}
        isPro={props.isPro}
      />
      <div class="flex-1 flex flex-col min-w-0 text-left">
        <span class={`text-xs font-bold truncate leading-none ${props.active ? 'text-[var(--brand)]' : 'text-[var(--text-primary)]'}`}>
          {props.name}
        </span>
        <Show when={props.meta}>
          <span class="text-[9px] text-[var(--text-muted)] truncate mt-1 leading-none">
            {props.meta}
          </span>
        </Show>
      </div>
      <Show when={props.active && showCheckIndicator()}>
        <span class="i-carbon-checkmark text-xs text-[var(--brand)] ml-1 shrink-0" />
      </Show>
    </div>
  )
}
