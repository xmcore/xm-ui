import { type JSX, onCleanup, createSignal, createEffect, Show, For, Portal, createMemo, createTrackedEffect } from '../utils/solidCompat';
import { useGlass } from '../contexts/GlassContext';
import { XM_Z_INDEX } from '@xmcore/tokens';
import { Avatar } from './Avatar';
export interface SelectOption {
  value: string
  label: string
  icon?: JSX.Element | string | (() => JSX.Element)
  disabled?: boolean
  children?: SelectOption[]
  /** 选项右侧计数角标（如素材分类库存），供 ProFilterGroup / Select 展示 */
  count?: number
  /** 选项行右侧动作插槽（如行内试听按钮），与选项按钮同排兄弟节点，点击不触发选中/收起 */
  action?: JSX.Element
}

export const renderOptionIcon = (icon?: any) => {
  if (!icon) return null;
  if (typeof icon === 'function') return icon();
  if (typeof icon === 'string') {
    if (icon.startsWith('http') || icon.startsWith('/') || icon.startsWith('data:') || icon.startsWith('blob:')) {
      return <Avatar src={icon} size={20} shape="square" />;
    }
    return <span class={icon} />;
  }
  return icon;
};

export interface OptionItemProps {
  opt: SelectOption
  selectedValue?: string
  onChange?: (value: string) => void
  activeHoverVal: string | null
  setActiveHoverVal: (val: string | null) => void
  setOpen: (open: boolean) => void
}

export function OptionItem(props: OptionItemProps) {
  const isGlass = useGlass()
  const hasChildren = () => !!(props.opt?.children && props.opt.children.length > 0)
  let itemRef: HTMLDivElement | undefined
  const [subMenuPos, setSubMenuPos] = createSignal({ top: 0, left: 0 })
  let hoverTimer: any

  const updateSubMenuPosition = () => {
    if (!itemRef) return
    const rect = itemRef.getBoundingClientRect()
    let left = rect.right - 1
    const menuWidth = 140
    if (left + menuWidth > window.innerWidth - 12) {
      left = rect.left - menuWidth + 1
    }
    setSubMenuPos({
      top: rect.top,
      left: left
    })
  }

  createTrackedEffect(() => {
    if (hasChildren() && props.activeHoverVal === props.opt.value) {
      updateSubMenuPosition()
      window.addEventListener('scroll', updateSubMenuPosition, true)
      window.addEventListener('resize', updateSubMenuPosition)
      return () => {
        window.removeEventListener('scroll', updateSubMenuPosition, true)
        window.removeEventListener('resize', updateSubMenuPosition)
      }
    }
  })

  onCleanup(() => {
    if (hoverTimer) clearTimeout(hoverTimer)
  })

  const isCurrentActive = createMemo(() => 
    props.opt.value === props.selectedValue || (hasChildren() && props.opt.children!.some(c => c.value === props.selectedValue))
  )

  return (
    <div 
      ref={itemRef}
      class="relative group"
      style={{ background: 'transparent' }}
      onMouseEnter={() => {
        if (hoverTimer) clearTimeout(hoverTimer)
        if (hasChildren()) props.setActiveHoverVal(props.opt.value)
      }}
      onMouseLeave={() => {
        if (hasChildren()) {
          hoverTimer = setTimeout(() => {
            props.setActiveHoverVal(null)
          }, 250)
        }
      }}
    >
      <div class="flex w-full items-center">
        <button
          type="button"
          style={{ background: 'transparent' }}
          class={[
            'xm-select-option flex-1 min-w-0 text-left flex items-center justify-between',
            {
              'xm-select-option-active': isCurrentActive(),
              'xm-select-option-disabled': !!props.opt.disabled,
            }
          ]}
          disabled={props.opt.disabled && !hasChildren()}
          onClick={(e) => {
            e.stopPropagation()
            if (props.opt.disabled) return
            if (hasChildren()) {
              if (hoverTimer) clearTimeout(hoverTimer)
              props.setActiveHoverVal(props.activeHoverVal === props.opt.value ? null : props.opt.value)
            } else {
              props.onChange?.(props.opt.value)
              props.setOpen(false)
            }
          }}
        >
          <div class="flex min-w-0 flex-1 items-center gap-2 overflow-hidden bg-transparent" style={{ background: 'transparent' }}>
            <Show when={props.opt.icon}>
              <span class="flex-shrink-0 opacity-80 bg-transparent" style={{ background: 'transparent' }}>{renderOptionIcon(props.opt.icon)}</span>
            </Show>
            <span class="truncate bg-transparent" style={{ background: 'transparent' }}>{props.opt.label}</span>
          </div>
          <Show when={hasChildren()}>
            <svg width="10" height="10" viewBox="0 0 12 12" fill="none" class="text-gray-400 opacity-60">
              <path d="M4.5 2.5L8 6L4.5 9.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
          </Show>
        </button>
        <Show when={props.opt.action}>
          <div class="flex shrink-0 items-center pr-1" onClick={(e) => e.stopPropagation()}>
            {props.opt.action}
          </div>
        </Show>
      </div>

      <Show when={hasChildren() && props.activeHoverVal === props.opt.value && Array.isArray(props.opt.children) && props.opt.children.length > 0}>
        <Portal>
          <div 
            class={`fixed p-1 min-w-[140px] rounded-lg flex flex-col pointer-events-auto ${isGlass() ? 'xm-select-dropdown xm-select-glass-dropdown' : 'xm-select-glass-panel'}`}
            style={{ 
              "z-index": String(XM_Z_INDEX.dropdown + 10),
              top: `${subMenuPos().top}px`,
              left: `${subMenuPos().left}px`
            }}
            onMouseEnter={() => {
              if (hoverTimer) clearTimeout(hoverTimer)
            }}
            onMouseLeave={() => {
              hoverTimer = setTimeout(() => {
                props.setActiveHoverVal(null)
              }, 250)
            }}
          >
            <For keyed={false} each={props.opt.children!.filter(Boolean)}>
              {(child) => {
                const isChildActive = createMemo(() => child().value === props.selectedValue)
                return (
                  <button
                    type="button"
                    class={[
                      'xm-select-option',
                      {
                        'xm-select-option-active': isChildActive(),
                        'xm-select-option-disabled': !!child().disabled,
                      }
                    ]}
                    disabled={child().disabled}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!child().disabled) {
                        props.onChange?.(child().value)
                        props.setOpen(false)
                      }
                    }}
                  >
                    <div class="flex items-center gap-2 bg-transparent" style={{ background: 'transparent' }}>
                      <Show when={child().icon}>
                        <span class="flex-shrink-0 opacity-80 bg-transparent" style={{ background: 'transparent' }}>{renderOptionIcon(child().icon)}</span>
                      </Show>
                      <span class="truncate bg-transparent" style={{ background: 'transparent' }}>{child().label}</span>
                    </div>
                  </button>
                )
              }}
            </For>
          </div>
        </Portal>
      </Show>
    </div>
  )
}
