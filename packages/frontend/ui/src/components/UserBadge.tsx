import { omit, type JSX, Show, createMemo } from '../utils/solidCompat'
import { Avatar } from './Avatar'
import { Tooltip } from './Tooltip'
import { getPresetAvatar } from '@xmcore/utils'

export interface UserBadgeProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** 头像图片 URL（若为空则自动通过 userId 或 name 衍生官方预设头像） */
  avatar?: string | null
  /** 用户唯一标识或种子（用于生成稳定的预设头像） */
  userId?: string | null
  /** 用户名称 / 昵称 */
  name?: string | null
  /** 辅助副标题信息（如工号、@username、邮箱等） */
  meta?: string | JSX.Element | null
  /** 尺寸档位：'xs'(20px) | 'sm'(28px) | 'md'(36px) | 'lg'(44px) 或像素数值，默认 'sm' */
  size?: 'xs' | 'sm' | 'md' | 'lg' | number
  /** 头像形状，默认 'circle' */
  shape?: 'circle' | 'square'
  /** 是否显示在线状态点 */
  showStatus?: boolean
  /** 在线状态 */
  online?: boolean
  /** 是否 Pro 会员（金边标识） */
  isPro?: boolean
  /** 是否开启悬浮放大与详情 Tooltip，默认 true */
  tooltip?: boolean | JSX.Element
  /** 根容器额外 class */
  class?: string
  /** 名称文字 class */
  nameClass?: string
  /** 次要信息 class */
  metaClass?: string
}

/**
 * UserBadge — XM 全生态统一用户头像与名称展示徽章
 *
 * 专门用于在表格列、卡片、列表项中统一展示用户头像 + 昵称 + 辅助说明。
 * 具备预设头像优雅回退、Pro金边、状态指示与悬浮大图预览能力。
 */
export function UserBadge(props: UserBadgeProps) {
  const others = omit(props, 'avatar', 'userId', 'name', 'meta', 'size', 'shape', 'showStatus', 'online', 'isPro', 'tooltip', 'class', 'nameClass', 'metaClass')

  const avatarSize = createMemo(() => {
    if (props.size === 'xs') return 20
    if (props.size === 'sm') return 28
    if (props.size === 'md') return 36
    if (props.size === 'lg') return 44
    if (typeof props.size === 'number') return props.size
    return 28
  })

  const effectiveAvatar = createMemo(() => {
    if (props.avatar && props.avatar.trim()) return props.avatar.trim()
    return getPresetAvatar(props.userId || props.name || 'user')
  })

  const displayName = createMemo(() => props.name?.trim() || '—')
  const showTooltip = createMemo(() => props.tooltip !== false)

  const content = (
    <div
      class={`inline-flex items-center gap-2 max-w-full select-none ${props.class || ''}`}
      {...others}
    >
      <Avatar
        src={effectiveAvatar()}
        name={displayName()}
        size={avatarSize()}
        shape={props.shape || 'circle'}
        showStatus={props.showStatus}
        online={props.online}
        isPro={props.isPro}
        class="shrink-0"
      />
      <div class="flex min-w-0 flex-col leading-tight overflow-hidden text-left">
        <span class={`text-xs font-medium text-[var(--text-primary,#111827)] truncate ${props.nameClass || ''}`}>
          {displayName()}
        </span>
        <Show when={props.meta}>
          <span class={`text-[10px] text-[var(--text-muted,#94a3b8)] truncate mt-0.5 ${props.metaClass || ''}`}>
            {props.meta}
          </span>
        </Show>
      </div>
    </div>
  )

  return (
    <Show
      when={showTooltip()}
      fallback={content}
    >
      <Tooltip
        content={
          typeof props.tooltip === 'object' && props.tooltip !== null && !Array.isArray(props.tooltip) ? (
            props.tooltip
          ) : (
            <div class="flex flex-col items-center gap-2 p-1.5 min-w-[80px]">
              <Avatar
                src={effectiveAvatar()}
                name={displayName()}
                size={72}
                shape={props.shape || 'circle'}
                isPro={props.isPro}
                class="shadow-xl ring-2 ring-[rgba(255,255,255,0.2)]"
              />
              <div class="flex flex-col items-center min-w-0 max-w-[140px] text-center">
                <span class="text-xs font-semibold text-white truncate max-w-full">
                  {displayName()}
                </span>
                <Show when={props.meta && typeof props.meta === 'string'}>
                  <span class="text-[10px] text-[rgba(255,255,255,0.7)] truncate max-w-full mt-0.5">
                    {props.meta as string}
                  </span>
                </Show>
              </div>
            </div>
          )
        }
      >
        {content}
      </Tooltip>
    </Show>
  )
}
