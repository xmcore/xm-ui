import { omit, JSX, merge, Show } from '../utils/solidCompat';
/**
 * Divider — 分割线组件
 *
 * 1px 厚度的低对比度线条，支持水平/垂直、文字与图标任意组合及对齐方式。
 */

export interface DividerProps {
  type?: 'horizontal' | 'vertical'
  dashed?: boolean
  orientation?: 'left' | 'right' | 'center'
  /** 快捷文本内容（可与 icon 任意组合，若传入 children 则优先渲染 children） */
  text?: string
  /** 图标类名（UnoCSS 图标，如 i-carbon-flash） */
  icon?: string
  /** 图标相对文字的位置 */
  iconPosition?: 'left' | 'right'
  class?: string
  children?: JSX.Element
}

export function Divider(props: DividerProps) {
  const merged = merge({ type: 'horizontal', orientation: 'center', iconPosition: 'left' }, props)
  const others = omit(merged, 'type', 'dashed', 'orientation', 'text', 'icon', 'iconPosition', 'class', 'children')

  const borderStyle = () => merged.dashed ? 'dashed' : 'solid'
  const textContent = () => merged.children ?? (merged.text ? merged.text : undefined)
  const hasCenterSlot = () => Boolean(merged.icon || textContent())

  const renderCenterSlot = () => (
    <span class="px-3 inline-flex items-center gap-1.5 text-xs text-[var(--text-secondary)] font-medium whitespace-nowrap">
      <Show when={merged.icon && merged.iconPosition !== 'right'}>
        <span class={`${merged.icon} text-sm shrink-0`} aria-hidden="true" />
      </Show>
      <Show when={textContent()}>
        <span>{textContent()}</span>
      </Show>
      <Show when={merged.icon && merged.iconPosition === 'right'}>
        <span class={`${merged.icon} text-sm shrink-0`} aria-hidden="true" />
      </Show>
    </span>
  )

  return (
    <Show
      when={merged.type === 'horizontal'}
      fallback={
        <span
          role="separator"
          class={`inline-block align-middle mx-2 h-3.5 border-l border-[var(--border)] ${merged.class || ''}`}
          style={{ 'border-left-style': borderStyle(), 'border-left-width': '1px' }}
          {...others}
        />
      }
    >
      <div
        role="separator"
        class={`flex items-center w-full my-4 ${merged.class || ''}`}
        {...others}
      >
        <Show
          when={hasCenterSlot()}
          fallback={
            <div
              class="w-full border-t border-[var(--border)]"
              style={{ 'border-top-style': borderStyle(), 'border-top-width': '1px' }}
            />
          }
        >
          <div
            class="flex-grow border-t border-[var(--border)]"
            style={{
              'border-top-style': borderStyle(),
              'border-top-width': '1px',
              'max-width': merged.orientation === 'left' ? '5%' : merged.orientation === 'right' ? '95%' : 'none'
            }}
          />
          {renderCenterSlot()}
          <div
            class="flex-grow border-t border-[var(--border)]"
            style={{
              'border-top-style': borderStyle(),
              'border-top-width': '1px',
              'max-width': merged.orientation === 'right' ? '5%' : merged.orientation === 'left' ? '95%' : 'none'
            }}
          />
        </Show>
      </div>
    </Show>
  )
}
