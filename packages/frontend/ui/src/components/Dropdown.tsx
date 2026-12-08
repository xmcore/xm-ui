import { onCleanup, createSignal, omit, JSX, Show, For } from '../utils/solidCompat';
import { xmZVar } from '@xmcore/tokens';
/**
 * Dropdown — 下拉菜单
 */

export interface DropdownItem {
  key: string
  label: JSX.Element
  icon?: string
  disabled?: boolean
  danger?: boolean
  onClick?: () => void
}

export interface DropdownProps {
  items: DropdownItem[]
  trigger?: 'hover' | 'click'
  placement?: 'bottom-start' | 'bottom-end'
  children: JSX.Element
  class?: string
}

export function Dropdown(props: DropdownProps) {
  const others = omit(props, 'items', 'trigger', 'placement', 'children', 'class')
  const [open, setOpen] = createSignal(false)
  let containerRef: HTMLDivElement | undefined

  const isClick = () => (props.trigger || 'hover') === 'click'
  const isEnd = () => (props.placement || 'bottom-end') === 'bottom-end'

  // 点击模式：外部点击关闭（使用捕获阶段确保穿透 stopPropagation 拦截）
  const handleClickOutside = (e: Event) => {
    if (open() && containerRef && !containerRef.contains(e.target as Node)) {
      setOpen(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (open() && e.key === 'Escape') {
      setOpen(false);
    }
  };

  if (typeof document !== 'undefined') {
    document.addEventListener('pointerdown', handleClickOutside, true);
    document.addEventListener('mousedown', handleClickOutside, true);
    document.addEventListener('keydown', handleKeyDown, true);
    onCleanup(() => {
      document.removeEventListener('pointerdown', handleClickOutside, true);
      document.removeEventListener('mousedown', handleClickOutside, true);
      document.removeEventListener('keydown', handleKeyDown, true);
    });
  }

  return (
    <div
      ref={containerRef}
      class={`relative inline-flex ${props.class || ''}`}
      onMouseEnter={() => !isClick() && setOpen(true)}
      onMouseLeave={() => !isClick() && setOpen(false)}
      {...others}
    >
      <div class="inline-flex cursor-pointer" onClick={() => isClick() && setOpen(!open())}>
        {props.children}
      </div>

      <Show when={open()}>
        <div
          class={`absolute top-full mt-1 min-w-[140px] bg-[var(--bg-elevated,#fff)] border border-[var(--border,#e5e7eb)] rounded-xl shadow-lg py-1 animate-fade-in ${isEnd() ? 'right-0' : 'left-0'}`}
          style={{ "z-index": xmZVar('dropdown') }}
          onClick={() => setOpen(false)}
        >
          <For keyed={false} each={props.items}>
            {(item) => (
              <button
                type="button"
                disabled={item().disabled}
                onClick={(e) => {
                  e.stopPropagation()
                  if (item().disabled) return
                  item().onClick?.()
                  setOpen(false)
                }}
                class={`w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-left transition-colors border-none bg-transparent
                  ${item().disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-[var(--bg-hover,#f3f4f6)]'}
                  ${item().danger ? 'text-[var(--danger,#ef4444)]' : 'text-[var(--text-primary)]'}
                `}
              >
                <Show when={item().icon}>
                  <span class={`${item().icon} text-base ${item().danger ? '' : 'text-[var(--text-secondary)]'}`} />
                </Show>
                {item().label}
              </button>
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
