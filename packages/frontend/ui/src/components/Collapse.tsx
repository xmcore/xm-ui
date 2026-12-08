import { createSignal, type JSX, createContext, useContext, omit, Show } from '../utils/solidCompat';
interface CollapseContextValue {
  activeKeys: () => string[]
  toggle: (key: string) => void
  expandIconPosition: () => 'left' | 'right'
  ghost: () => boolean
}

const CollapseContext = createContext<CollapseContextValue>()

export interface CollapseProps {
  activeKey?: string | string[]
  defaultActiveKey?: string | string[]
  onChange?: (key: string | string[]) => void
  accordion?: boolean
  bordered?: boolean
  ghost?: boolean
  expandIconPosition?: 'left' | 'right'
  children?: JSX.Element
  class?: string
}

export function Collapse(props: CollapseProps) {
  const rest = omit(props, 'activeKey', 'defaultActiveKey', 'onChange', 'accordion', 'bordered', 'ghost', 'expandIconPosition', 'children', 'class')

  const [internalKeys, setInternalKeys] = createSignal<string[]>(
    props.defaultActiveKey 
      ? (Array.isArray(props.defaultActiveKey) ? props.defaultActiveKey : [props.defaultActiveKey])
      : []
  )

  const activeKeys = () => {
    if (props.activeKey !== undefined) {
      return Array.isArray(props.activeKey) ? props.activeKey : [props.activeKey]
    }
    return internalKeys()
  }

  const toggle = (key: string) => {
    let next: string[]
    if (props.accordion) {
      next = activeKeys().includes(key) ? [] : [key]
    } else {
      next = activeKeys().includes(key)
        ? activeKeys().filter(k => k !== key)
        : [...activeKeys(), key]
    }

    setInternalKeys(next)
    props.onChange?.(props.accordion ? (next[0] || '') : next)
  }

  const contextValue: CollapseContextValue = {
    activeKeys,
    toggle,
    expandIconPosition: () => props.expandIconPosition ?? 'right',
    ghost: () => props.ghost ?? false
  }

  const cls = () => {
    let c = 'flex flex-col text-sm text-[var(--text-primary)] w-full transition-all'
    if (props.bordered !== false && !props.ghost) {
      c += ' border border-[var(--border)] rounded-xl overflow-hidden'
    }
    if (props.class) c += ` ${props.class}`
    return c
  }

  return (
    <CollapseContext value={contextValue}>
      <div class={cls()} {...rest}>
        {props.children}
      </div>
    </CollapseContext>
  )
}

export interface CollapsePanelProps {
  key: string
  header: JSX.Element
  disabled?: boolean
  children?: JSX.Element
  class?: string
}

export function CollapsePanel(props: CollapsePanelProps) {
  const context = useContext(CollapseContext)
  if (!context) throw new Error('CollapsePanel must be used within a Collapse')

  const isActive = () => context.activeKeys().includes(props.key)

  return (
    <div 
      class={`border-b border-[var(--border)] last:border-b-0 ${context.ghost() ? 'border-b-0' : ''} ${props.class || ''}`}
    >
      <div 
        class={`flex items-center gap-2 p-3 cursor-pointer transition-colors select-none ${
          context.ghost() ? 'hover:bg-[var(--bg-hover)] rounded-lg' : 'bg-[var(--bg-panel)] hover:bg-[var(--bg-hover)]'
        } ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''} ${
          context.expandIconPosition() === 'left' ? 'flex-row' : 'justify-between'
        }`}
        onClick={() => !props.disabled && context.toggle(props.key)}
      >
        <Show when={context.expandIconPosition() === 'left'}>
          <span 
            class={`i-carbon-chevron-right text-[var(--text-muted)] transition-transform duration-300 ${
              isActive() ? 'rotate-90' : ''
            }`} 
          />
        </Show>
        <div class="font-medium flex-1">{props.header}</div>
        <Show when={context.expandIconPosition() !== 'left'}>
          <span 
            class={`i-carbon-chevron-down text-[var(--text-muted)] transition-transform duration-300 ${
              isActive() ? 'rotate-180' : ''
            }`} 
          />
        </Show>
      </div>
      <div 
        class={`grid transition-all duration-300 ease-in-out ${
          isActive() ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div class="overflow-hidden">
          <div class={`p-3 text-[var(--text-secondary)] text-xs ${context.ghost() ? '' : 'border-t border-[var(--border)]'}`}>
            {props.children}
          </div>
        </div>
      </div>
    </div>
  )
}
