import { XM_Z_INDEX } from '@xmcore/tokens';
import { onCleanup, createSignal, createEffect, onSettled, omit, JSX, Show, merge, Portal, createTrackedEffect } from '../utils/solidCompat';
import { TreeView, TreeNode } from './TreeView';
import { TreeSelectStyles } from './TreeSelect/TreeSelectStyles';
import { findNodePath, useTreeSelectSearch } from './TreeSelect/useTreeSelectSearch';
/**
 * TreeSelect — 树选择器（下拉层 Portal + fixed，支持层级折叠展开与选中）
 */

export interface TreeSelectProps {
  nodes: TreeNode[]
  value?: string
  onChange?: (value: string, node: TreeNode) => void
  placeholder?: string
  label?: string
  error?: string
  disabled?: boolean
  class?: string
  size?: 'sm' | 'md' | 'lg'
  clearable?: boolean
  prompt?: string
  style?: JSX.CSSProperties
  separator?: string
  searchable?: boolean
  searchPlaceholder?: string
  showPath?: boolean
  onlySelectLeaf?: boolean
}

export function TreeSelect(rawProps: TreeSelectProps) {
  const props = merge(
    {
      placeholder: '请选择',
      separator: ' / ',
      clearable: true,
      size: 'sm' as const,
      searchable: true,
      showPath: true,
      onlySelectLeaf: false,
    },
    rawProps,
  )

  const [open, setOpen] = createSignal(false)
  const [searchQuery, setSearchQuery] = createSignal('')
  const [popoverPos, setPopoverPos] = createSignal({ top: 0, left: 0, width: 200 })
  let ref: HTMLDivElement | undefined
  let dropdownRef: HTMLDivElement | undefined

  function updateDropdownPosition() {
    if (!ref) return
    const r = ref.getBoundingClientRect()
    const gap = 4

    const dropdownHeight = dropdownRef?.offsetHeight || 280
    const dropdownWidth = dropdownRef?.offsetWidth || Math.max(r.width, 180)
    const spaceBelow = window.innerHeight - r.bottom
    const spaceAbove = r.top

    const shouldShowUp = spaceBelow < dropdownHeight + 20 && spaceAbove > spaceBelow

    let left = r.left
    if (left + dropdownWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - dropdownWidth - 12)
    }

    setPopoverPos({
      top: shouldShowUp ? (r.top - dropdownHeight - gap) : (r.bottom + gap),
      left: left,
      width: r.width,
    })
  }

  const handleClickOutside = (e: MouseEvent) => {
    const t = e.target as Node
    if (ref?.contains(t)) return
    if (dropdownRef?.contains(t)) return
    setOpen(false)
  }

  onSettled(() => document.addEventListener('mousedown', handleClickOutside, true))
  onCleanup(() => {
    document.removeEventListener('mousedown', handleClickOutside, true)
  })

  createTrackedEffect(() => {
    if (!open()) {
      setSearchQuery('')
    }
  })

  createTrackedEffect(() => {
    if (!open()) return
    if (ref) {
      const r = ref.getBoundingClientRect()
      setPopoverPos(p => ({ ...p, left: r.left, width: Math.max(r.width, 180) }))
    }
    updateDropdownPosition()
    requestAnimationFrame(() => updateDropdownPosition())

    const onReposition = () => updateDropdownPosition()
    window.addEventListener('scroll', onReposition, true)
    window.addEventListener('resize', onReposition)
    onCleanup(() => {
      window.removeEventListener('scroll', onReposition, true)
      window.removeEventListener('resize', onReposition)
    })
  })

  const filteredNodes = useTreeSelectSearch(() => props.nodes, searchQuery)

  const selectedPath = () => {
    if (!props.value) return undefined
    return findNodePath(props.nodes, props.value)
  }

  const displayLabel = () => {
    const path = selectedPath()
    if (!path) return undefined
    if (props.showPath) {
      return path.map(n => n.label).join(props.separator)
    } else {
      return path[path.length - 1].label
    }
  }

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation()
    if (props.onChange) {
      props.onChange('', { key: '', label: '' })
    }
  }

  return (
    <div
      class={`xm-tree-select flex flex-col gap-1.5 min-w-0 ${props.class || ''}`}
      style={props.style}
    >
      <TreeSelectStyles />

      <Show when={props.label}>
        <label class="text-sm font-500 text-[var(--text-secondary)] ml-0.5">{props.label}</label>
      </Show>

      <div ref={ref} class="relative">
        <button
          type="button"
          class={[
            'xm-tree-select-trigger',
            {
              'xm-tree-select-error': !!props.error,
              'xm-tree-select-open': open(),
              'xm-tree-select-disabled': !!props.disabled,
              'xm-tree-select-size-sm': props.size === 'sm',
              'xm-tree-select-size-md': props.size === 'md',
              'xm-tree-select-size-lg': props.size === 'lg',
            }
          ]}
          disabled={props.disabled}
          onClick={() => !props.disabled && setOpen((v) => !v)}
        >
          <div class="flex items-center gap-2 overflow-hidden flex-1 mr-1.5">
            <Show when={props.prompt}>
              <span class="flex-shrink-0 text-[var(--text-muted)] font-800 pointer-events-none select-none">
                {props.prompt}:
              </span>
            </Show>

            <Show when={selectedPath() && selectedPath()![selectedPath()!.length - 1].icon}>
              <span class={`${selectedPath()![selectedPath()!.length - 1].icon} flex-shrink-0 opacity-70 scale-90`} />
            </Show>

            <span
              style={{
                color: props.value ? 'var(--text-primary)' : 'var(--text-muted)',
                overflow: 'hidden',
                'text-overflow': 'ellipsis',
                'white-space': 'nowrap',
                'text-align': 'left',
              }}
            >
              {displayLabel() || props.placeholder}
            </span>
          </div>

          <div class="flex items-center gap-1.5 shrink-0">
            <Show when={props.clearable && props.value && !props.disabled}>
              <button
                type="button"
                class="p-0.5 hover:bg-[var(--bg-hover)] rounded-full transition-colors flex items-center justify-center border-none bg-transparent cursor-pointer"
                onClick={handleClear}
                title="清除选择"
              >
                <span class="i-carbon-close text-[16px] text-[var(--text-muted)] hover:text-[var(--text-primary)]" />
              </button>
            </Show>

            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              style={{
                transform: open() ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.2s ease',
              }}
            >
              <path
                d="M2.5 4.5L6 8L9.5 4.5"
                stroke="currentColor"
                stroke-width="1.5"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
          </div>
        </button>

        <Show when={open()}>
          <Portal>
            <div
              ref={(el) => {
                dropdownRef = el
              }}
              class="xm-tree-select-dropdown-portal pointer-events-auto"
              style={{
                position: 'fixed',
                top: `${popoverPos().top}px`,
                left: `${popoverPos().left}px`,
                'min-width': `${popoverPos().width}px`,
                'max-width': 'min(95vw, 450px)',
                'z-index': XM_Z_INDEX.dropdown,
              }}
            >
              <div class="xm-tree-select-dropdown">
                <Show when={props.searchable}>
                  <div class="xm-tree-select-search-container border-b border-[var(--border-subtle)]">
                    <span class="i-carbon-search text-xs text-[var(--text-muted)] flex-shrink-0" />
                    <input
                      type="text"
                      class="xm-tree-select-search-input"
                      placeholder={props.searchPlaceholder || '输入关键字搜索节点…'}
                      value={searchQuery()}
                      onInput={(e) => setSearchQuery(e.currentTarget.value)}
                      onClick={(e) => e.stopPropagation()}
                      onMouseDown={(e) => e.stopPropagation()}
                    />
                    <Show when={searchQuery()}>
                      <button
                        type="button"
                        class="p-0.5 hover:bg-[var(--bg-hover)] rounded-full transition-colors flex items-center justify-center border-none bg-transparent cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation()
                          setSearchQuery('')
                        }}
                      >
                        <span class="i-carbon-close text-xs text-[var(--text-muted)]" />
                      </button>
                    </Show>
                  </div>
                </Show>

                <div class="xm-tree-select-scroll max-h-[260px] overflow-y-auto p-2">
                  <Show
                    when={filteredNodes() && filteredNodes().length > 0}
                    fallback={
                      <div class="px-3 py-6 text-center text-xs text-[var(--text-muted)]">没有检索到匹配的节点</div>
                    }
                  >
                    <TreeView
                      nodes={filteredNodes()}
                      selectedKey={props.value}
                      onlySelectLeaf={props.onlySelectLeaf}
                      onSelect={(key, node) => {
                        props.onChange?.(key, node)
                        setOpen(false)
                      }}
                    />
                  </Show>
                </div>
              </div>
            </div>
          </Portal>
        </Show>
      </div>

      <Show when={props.error}>
        <span class="text-xs" style={{ color: 'var(--danger, #ef4444)', 'margin-left': '2px' }}>{props.error}</span>
      </Show>
    </div>
  )
}
