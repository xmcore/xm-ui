import { createSignal, type JSX, createContext, useContext, omit, Show } from '../utils/solidCompat';

export interface AccordionContextValue {
  activeKeys: () => string[]
  toggle: (key: string) => void
  expandIconPosition: () => 'left' | 'right'
  variant: () => 'default' | 'card' | 'separated' | 'ghost'
  ghost: () => boolean
}

export const AccordionContext = createContext<AccordionContextValue>()

export interface AccordionProps {
  /** 当前激活展开的 key（受控） */
  activeKey?: string | string[]
  /** 默认激活展开的 key（非受控） */
  defaultActiveKey?: string | string[]
  /** 展开切换回调 */
  onChange?: (key: string | string[]) => void
  /** 是否允许多个同时展开；默认 false（手风琴模式，仅单项展开） */
  multiple?: boolean
  /** 视觉变体风格：default(经典连续) | card(独立外边框阴影卡片) | separated(独立圆角胶囊块) | ghost(幽灵通透) */
  variant?: 'default' | 'card' | 'separated' | 'ghost'
  /** 是否带边框（default 风格生效） */
  bordered?: boolean
  /** 幽灵通透模式 */
  ghost?: boolean
  /** 展开折叠图标位置，默认 'right' */
  expandIconPosition?: 'left' | 'right'
  /** 外层容器自定义 class */
  class?: string
  children?: JSX.Element
}

/**
 * 🌟 Accordion 手风琴组件
 *
 * 遵循全生态成熟 UI 设计标准：
 * - 默认单项展开（手风琴死锁），支持 multiple 多项并开
 * - CSS Grid 0fr -> 1fr 丝滑零抖动高度自适应弹性展开动画
 * - 支持 default / card / separated / ghost 四大高质感设计风格
 */
export function Accordion(props: AccordionProps) {
  const rest = omit(
    props,
    'activeKey',
    'defaultActiveKey',
    'onChange',
    'multiple',
    'variant',
    'bordered',
    'ghost',
    'expandIconPosition',
    'class',
    'children'
  )

  const [internalKeys, setInternalKeys] = createSignal<string[]>(
    props.defaultActiveKey
      ? Array.isArray(props.defaultActiveKey)
        ? props.defaultActiveKey
        : [props.defaultActiveKey]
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
    const isMultiple = Boolean(props.multiple)

    if (isMultiple) {
      next = activeKeys().includes(key)
        ? activeKeys().filter((k) => k !== key)
        : [...activeKeys(), key]
    } else {
      next = activeKeys().includes(key) ? [] : [key]
    }

    setInternalKeys(next)
    props.onChange?.(isMultiple ? next : next[0] || '')
  }

  const variant = () => props.variant || (props.ghost ? 'ghost' : 'default')

  const contextValue: AccordionContextValue = {
    activeKeys,
    toggle,
    expandIconPosition: () => props.expandIconPosition ?? 'right',
    variant,
    ghost: () => props.ghost ?? variant() === 'ghost',
  }

  const cls = () => {
    const v = variant()
    let c = 'flex flex-col text-sm text-[var(--text-primary)] w-full transition-all'
    if (v === 'separated' || v === 'card') {
      c += ' gap-2.5 sm:gap-3'
    } else if (props.bordered !== false && !props.ghost) {
      c += ' border border-[var(--border)] rounded-2xl overflow-hidden divide-y divide-[var(--border)]'
    }
    if (props.class) c += ` ${props.class}`
    return c
  }

  return (
    <AccordionContext value={contextValue}>
      <div class={cls()} {...rest}>
        {props.children}
      </div>
    </AccordionContext>
  )
}

export interface AccordionItemProps {
  /** 唯一 key */
  key: string
  /** 头部内容，支持传渲染函数获取激活状态 */
  header: JSX.Element | ((active: boolean) => JSX.Element)
  /** 右侧扩展操作区（点击不会触发折叠切换） */
  extra?: JSX.Element
  /** 自定义展开/折叠图标 */
  expandIcon?: JSX.Element | ((active: boolean) => JSX.Element)
  /** 禁用展开 */
  disabled?: boolean
  /** 根节点 class */
  class?: string
  /** 头部容器 class */
  headerClass?: string
  /** 内容面板 class */
  contentClass?: string
  children?: JSX.Element
}

/**
 * 🌟 AccordionItem 手风琴单元
 */
export function AccordionItem(props: AccordionItemProps) {
  const context = useContext(AccordionContext)
  if (!context) throw new Error('AccordionItem must be used within an Accordion')

  const isActive = () => context.activeKeys().includes(props.key)
  const variant = () => context.variant()

  const itemClass = () => {
    const v = variant()
    const active = isActive()
    let c = 'transition-all duration-200 overflow-hidden'

    if (v === 'card') {
      c += ` rounded-2xl border ${
        active
          ? 'border-[var(--brand,#3b82f6)] bg-[var(--bg-elevated,#ffffff)] shadow-md ring-1 ring-inset ring-[var(--brand,#3b82f6)]/15'
          : 'border-[var(--border-subtle,rgba(0,0,0,0.06))] bg-[var(--bg-card,#ffffff)] hover:border-[var(--border,#cbd5e1)] shadow-sm'
      }`
    } else if (v === 'separated') {
      c += ` rounded-xl border ${
        active
          ? 'border-[var(--brand,#3b82f6)]/40 bg-[var(--bg-elevated,#ffffff)] shadow-sm'
          : 'border-[var(--border-subtle,rgba(0,0,0,0.05))] bg-[var(--bg-panel,rgba(0,0,0,0.02))] hover:bg-[var(--bg-hover,rgba(0,0,0,0.04))]'
      }`
    } else if (v === 'ghost') {
      c += ' rounded-xl'
    }
    if (props.class) c += ` ${props.class}`
    return c
  }

  const headerClass = () => {
    const active = isActive()
    const v = variant()
    let c = 'flex items-center gap-2.5 p-3.5 sm:p-4 cursor-pointer select-none transition-colors'
    if (v === 'ghost') {
      c += ' hover:bg-[var(--bg-hover)] rounded-xl'
    } else if (v === 'default') {
      c += active ? ' bg-[var(--bg-hover,#f8fafc)]' : ' bg-[var(--bg-panel,#ffffff)] hover:bg-[var(--bg-hover,#f8fafc)]'
    }
    if (props.disabled) c += ' opacity-50 cursor-not-allowed'
    if (props.headerClass) c += ` ${props.headerClass}`
    return c
  }

  return (
    <div class={itemClass()}>
      <div
        class={headerClass()}
        onClick={() => !props.disabled && context.toggle(props.key)}
      >
        <Show when={context.expandIconPosition() === 'left'}>
          <div class="shrink-0 flex items-center justify-center">
            {typeof props.expandIcon === 'function' ? (
              props.expandIcon(isActive())
            ) : props.expandIcon ? (
              props.expandIcon
            ) : (
              <span
                class={`i-carbon-chevron-right text-base text-[var(--text-muted)] transition-transform duration-300 ${
                  isActive() ? 'rotate-90 text-[var(--brand,#3b82f6)]' : ''
                }`}
              />
            )}
          </div>
        </Show>

        <div class="flex-1 min-w-0 font-medium">
          {typeof props.header === 'function' ? props.header(isActive()) : props.header}
        </div>

        <Show when={props.extra}>
          <div
            class="shrink-0 flex items-center gap-2 ml-2"
            onClick={(e) => e.stopPropagation()}
          >
            {props.extra}
          </div>
        </Show>

        <Show when={context.expandIconPosition() !== 'left'}>
          <div class="shrink-0 flex items-center justify-center ml-2">
            {typeof props.expandIcon === 'function' ? (
              props.expandIcon(isActive())
            ) : props.expandIcon ? (
              props.expandIcon
            ) : (
              <span
                class={`i-carbon-chevron-down text-base text-[var(--text-muted)] transition-transform duration-300 ${
                  isActive() ? 'rotate-180 text-[var(--brand,#3b82f6)] font-bold' : ''
                }`}
              />
            )}
          </div>
        </Show>
      </div>

      {/* 丝滑 CSS Grid 零抖动展开动画 */}
      <div
        class={`grid transition-all duration-300 ease-in-out ${
          isActive() ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div class="overflow-hidden">
          <div
            class={`p-4 sm:p-5 text-[var(--text-secondary)] text-xs border-t ${
              variant() === 'ghost'
                ? 'border-transparent'
                : 'border-[var(--border-subtle,rgba(0,0,0,0.06))]'
            } ${props.contentClass || ''}`}
          >
            {props.children}
          </div>
        </div>
      </div>
    </div>
  )
}

/** 别名兼容，支持 AccordionPanel */
export const AccordionPanel = AccordionItem
export type AccordionPanelProps = AccordionItemProps
