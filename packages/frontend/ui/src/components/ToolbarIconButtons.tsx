import { IconButton } from './IconButton';
import { merge, omit, For, type JSX } from '../utils/solidCompat';
/**
 * ToolbarIconButtons — 工具栏/标题栏图标按钮横排
 *
 * 统一圆角、描边与尺寸，避免同一视窗内关闭钮与刷新等操作视觉不一致。
 * 每项可单独 hoverStyle（如关闭用 danger）、iconSize、class 覆盖。
 */

export interface ToolbarIconButtonItem {
  icon: string
  onClick: JSX.EventHandler<HTMLButtonElement, MouseEvent>
  title?: string
  'aria-label'?: string
  hoverStyle?: 'default' | 'danger'
  /** 覆盖默认随 size 的图标字号 class */
  iconSize?: string
  disabled?: boolean
  /** 追加到单个按钮 root */
  class?: string
}

export interface ToolbarIconButtonsProps {
  items: ToolbarIconButtonItem[]
  /** sm=32px，md=36px（标题栏与整窗关闭推荐 md） */
  size?: 'sm' | 'md'
  gap?: string
  class?: string
  classList?: Record<string, boolean | undefined>
}

const SIZE_BOX: Record<'sm' | 'md', string> = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
}

const SIZE_ICON: Record<'sm' | 'md', string> = {
  sm: 'text-base',
  md: 'text-lg',
}

const SURFACE =
  'shrink-0 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] disabled:opacity-45 disabled:pointer-events-none'

export function ToolbarIconButtons(props: ToolbarIconButtonsProps) {
  const merged = merge({ size: 'md' as const, gap: 'gap-2' }, props)

  return (
    <div
      class={[
        `flex flex-row items-center pywebview-no-drag ${merged.gap} ${merged.class ?? ''}`,
        merged.classList
      ]}
      style={{ '-webkit-app-region': 'no-drag' }}
      data-tauri-drag-region="false"
    >
      <For keyed={false} each={merged.items}>
        {(item) => (
          <IconButton
            icon={item().icon}
            iconSize={item().iconSize ?? SIZE_ICON[merged.size]}
            hoverStyle={item().hoverStyle ?? 'default'}
            disabled={item().disabled}
            class={`${SURFACE} ${SIZE_BOX[merged.size]} pywebview-no-drag ${item().class ?? ''}`}
            style={{ '-webkit-app-region': 'no-drag' }}
            data-tauri-drag-region="false"
            onClick={item().onClick}
            title={item().title}
            aria-label={item()['aria-label'] ?? item().title}
          />
        )}
      </For>
    </div>
  )
}
