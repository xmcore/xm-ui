import { createEffect, createMemo, JSX, For, Show, createSignal, untrack, onSettled, createTrackedEffect } from '../utils/solidCompat';
import { scrollItemIntoContainerCenter } from './ScrollContainer';
import { ScrollRail } from './ScrollRail';
import { getTabAutoStorageKey, getStoredTab, setStoredTab } from '../utils/tabStorage';
/**
 * Tabs — 选项卡
 *
 * 支持 line / pills 两种风格
 * pills 模式下 Tab 栏支持小屏横向滚动
 */

export interface TabItem {
  key: string
  label: JSX.Element
  icon?: string
  disabled?: boolean
  children?: () => JSX.Element
}

export interface TabsProps {
  items: TabItem[]
  activeKey?: string
  defaultActiveKey?: string
  onChange?: (key: string) => void
  variant?: 'line' | 'pills' | 'solid' | 'glass' | 'capsule'
  size?: 'sm' | 'md'
  class?: string
  /** 追加到每个 Tab 按钮的 class（用于小屏压缩字号、内边距等） */
  tabButtonClass?: string
  /** 追加到 Tab 列表容器的 class（用于移除边框、背景等） */
  tabListClass?: string
  /** 追加到 Tab 内容面板容器的 class（用于调整间距等） */
  contentClass?: string
  /** solid 模式下是否使用原版实心不透明背景，默认 false (使用通透半透明) */
  opaque?: boolean
  /** 🌟 全局保活模式：仅隐藏不卸载已访问的 Tab 面板，保留滚动、输入与组件状态，实现零重载瞬间切换 */
  keepAlive?: boolean
  /** 可选：自定义持久化 Storage Key（缺省时自动根据当前页面路由与 Tabs 集合签名生成唯一键） */
  storageKey?: string
  /** 是否自动记忆/持久化选中的 Tab，刷新/重启或切换页面后自动恢复，默认 true */
  persist?: boolean
}

export interface KeepAliveItem {
  key: string
  children?: () => JSX.Element
}

export interface KeepAliveProps {
  activeKey: string
  items: KeepAliveItem[]
  class?: string
}

/** 🌟 全局通用保活容器：仅隐藏不卸载已访问的面板，保留滚动、输入、树展开等组件内部全部状态 */
export function KeepAlive(props: KeepAliveProps) {
  const [visitedKeys, setVisitedKeys] = createSignal<Set<string>>(new Set([props.activeKey]))
  createTrackedEffect(() => {
    const cur = props.activeKey
    if (cur) {
      setVisitedKeys((prev) => {
        if (prev.has(cur)) return prev
        const next = new Set(prev)
        next.add(cur)
        return next
      })
    }
  })

  return (
    <For keyed={false} each={props.items}>
      {(item) => {
        const isVisited = () => visitedKeys().has(item().key)
        const isActive = () => props.activeKey === item().key
        return (
          <Show when={isVisited()}>
            <div
              class={isActive() ? (props.class || 'h-full flex flex-col min-h-0 w-full') : 'hidden'}
              style={{ display: isActive() ? undefined : 'none' }}
            >
              {item().children ? item().children() : null}
            </div>
          </Show>
        )
      }}
    </For>
  )
}

/** 独立子树，支持常规销毁模式与 KeepAlive 保活模式 */
function TabsPanelBody(props: { active: () => string; items: TabItem[]; keepAlive?: boolean }) {
  if (props.keepAlive === false) {
    return (
      <>
        {(() => {
          const key = props.active()
          const activeItem = props.items.find((i) => i.key === key)
          return activeItem?.children ? activeItem.children() : null
        })()}
      </>
    )
  }

  return (
    <KeepAlive
      activeKey={props.active()}
      items={props.items}
      class="h-full flex flex-col min-h-0"
    />
  )
}

export function Tabs(props: TabsProps) {
  let rootRef: HTMLDivElement | undefined
  const storageKey = () => {
    if (props.persist === false) return ''
    if (props.storageKey) return props.storageKey
    const keys = props.items.map((i) => i.key)
    return getTabAutoStorageKey('tabs', keys)
  }

  const getInitial = () => {
    if (props.persist !== false) {
      const sKey = storageKey()
      if (sKey) {
        const saved = getStoredTab(sKey, props.items.map((i) => i.key))
        if (saved) return saved
      }
    }
    return props.activeKey || props.defaultActiveKey || props.items[0]?.key
  }

  const initialActive = untrack(getInitial)
  const [internalActive, setInternalActive] = createSignal(initialActive)
  const active = createMemo(() => (props.activeKey !== undefined ? props.activeKey : internalActive()))

  let isRestored = false

  onSettled(() => {
    if (props.persist !== false && props.items && props.items.length > 0) {
      const sKey = storageKey()
      if (sKey) {
        const validKeys = props.items.map((i) => i.key)
        const saved = getStoredTab(sKey, validKeys)
        if (saved && saved !== active()) {
          setInternalActive(saved)
          props.onChange?.(saved)
        }
      }
    }
    isRestored = true
  })

  createEffect(
    () => props.activeKey,
    (cur) => {
      if (isRestored && cur && props.persist !== false) {
        const sKey = storageKey()
        if (sKey && props.items.some((i) => i.key === cur)) {
          setStoredTab(sKey, cur)
        }
      }
    }
  )

  const scrollActiveTabIntoView = (key: string) => {
    if (!rootRef) return
    const container = rootRef.querySelector('.xm-scroll-rail-viewport, .xm-scroll-container') as HTMLElement
    if (!container || container.clientWidth === 0) return
    const escapedKey = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(key) : key.replace(/["\\]/g, '\\$&')
    const activeBtn = container.querySelector(`[data-tab-key="${escapedKey}"]`) as HTMLElement
    if (!activeBtn) return
    scrollItemIntoContainerCenter(activeBtn)
  }

  createEffect(
    () => active(),
    (k) => {
      if (k !== undefined) {
        requestAnimationFrame(() => {
          scrollActiveTabIntoView(k)
        })
      }
    }
  )

  const handleClick = (key: string, disabled?: boolean) => {
    if (disabled) return
    if (props.persist !== false) {
      const sKey = storageKey()
      if (sKey) {
        setStoredTab(sKey, key)
      }
    }
    setInternalActive(key)
    props.onChange?.(key)
  }

  const isPills = () => props.variant === 'pills'
  const isSolid = () => props.variant === 'solid'
  const isGlass = () => props.variant === 'glass'
  const isCapsule = () => props.variant === 'capsule'

  return (
    <div ref={rootRef} class={`flex flex-col max-w-full ${props.class?.includes('w-fit') || props.class?.includes('w-auto') ? 'w-fit' : (props.items.some(i => i.children) ? 'w-full h-full' : 'w-fit')} min-w-0 ${props.class || ''}`}>
      {/* 采用全生态通用 ScrollRail 核心底座包裹 Tabs，支持鼠标拖拽与左右步进箭头 */}
      <ScrollRail
        hideScrollbar={true}
        showArrows="auto"
        arrowVariant="light"
        gap={isSolid() || isGlass() || isPills() || isCapsule() ? 'gap-1.5' : 'gap-0'}
        class={`w-fit max-w-full min-w-0 ${ isGlass() ? (props.size === 'sm' ? 'p-1 bg-[color-mix(in_srgb,var(--text-primary)_3%,transparent)] border border-[color-mix(in_srgb,var(--text-primary)_5%,transparent)] rounded-xl' : 'p-1.5 bg-[color-mix(in_srgb,var(--text-primary)_3%,transparent)] border border-[color-mix(in_srgb,var(--text-primary)_5%,transparent)] rounded-2xl') : isSolid() ? (props.size === 'sm' ? 'p-0.5 h-8 box-border items-center bg-[var(--bg-panel)] rounded-xl shadow-sm border border-[var(--border-subtle)]' : 'p-1.5 bg-[var(--bg-panel)] rounded-2xl shadow-sm border border-[var(--border-subtle)]') : isCapsule() ? 'p-0.5 bg-transparent border-none' : isPills() ? (props.size === 'sm' ? 'p-0.5 h-8 box-border items-center bg-[rgba(15,23,42,0.035)] rounded-lg border border-transparent ' : 'p-1 bg-[rgba(15,23,42,0.035)] rounded-xl border border-transparent ') : 'w-full border-b border-[var(--border,#edf0f5)]' } ${props.tabListClass || ''}`}
        contentClass={`flex items-center ${isSolid() || isGlass() || isPills() || isCapsule() ? 'gap-1.5' : ''}`}
      >
        <For each={props.items} keyed={(item) => item.key}>
          {(item) => {
            const isActive = createMemo(() => active() === item().key);
            return (
              <button
                type="button"
                data-tab-key={item().key}
                disabled={item().disabled}
                onClick={(e) => {
                  handleClick(item().key, item().disabled);
                  if (!item().disabled) {
                    scrollItemIntoContainerCenter(e.currentTarget);
                  }
                }}
                class={`flex items-center justify-center whitespace-nowrap transition-all duration-200 outline-none appearance-none shrink-0
                  ${props.size === 'sm' ? 'gap-1.5 text-xs font-medium' : 'gap-2 text-xs md:text-sm'}
                  ${item().disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                  ${isGlass()
                     ? (props.size === 'sm'
                        ? `px-3 py-1 rounded-lg font-semibold border transition-all duration-200 ${isActive() ? 'bg-[rgba(var(--brand-rgb,7,193,96),0.15)] border-[rgba(var(--brand-rgb,7,193,96),0.2)] text-[var(--product-brand,var(--brand,#07c160))]' : 'bg-transparent border-transparent text-[var(--text-secondary,#6b7280)] hover:bg-[rgba(255,255,255,0.04)] hover:text-[var(--text-primary)]'}`
                        : `px-4 py-1.5 rounded-xl font-semibold border transition-all duration-200 ${isActive() ? 'bg-[rgba(var(--brand-rgb,7,193,96),0.15)] border-[rgba(var(--brand-rgb,7,193,96),0.2)] text-[var(--product-brand,var(--brand,#07c160))]' : 'bg-transparent border-transparent text-[var(--text-secondary,#6b7280)] hover:bg-[rgba(255,255,255,0.04)] hover:text-[var(--text-primary)]'}`)
                     : isSolid()
                     ? (props.size === 'sm'
                        ? `px-3 h-[26px] rounded-lg font-semibold border transition-all duration-200 ${isActive() ? (props.opaque ? 'bg-[var(--product-brand,var(--brand,#07c160))] border-[var(--product-brand,var(--brand,#07c160))] text-white' : 'bg-[rgba(var(--brand-rgb,7,193,96),0.12)] border-[rgba(var(--brand-rgb,7,193,96),0.2)] text-[var(--product-brand,var(--brand,#07c160))]') : 'bg-transparent border-transparent text-[var(--text-secondary,#64748b)] hover:bg-[var(--bg-hover,rgba(0,0,0,0.05))] hover:text-[var(--text-primary)]'}`
                        : `px-4 py-1.5 rounded-xl font-semibold border transition-all duration-200 ${isActive() ? (props.opaque ? 'bg-[var(--product-brand,var(--brand,#07c160))] border-[var(--product-brand,var(--brand,#07c160))] text-white' : 'bg-[rgba(var(--brand-rgb,7,193,96),0.12)] border-[rgba(var(--brand-rgb,7,193,96),0.2)] text-[var(--product-brand,var(--brand,#07c160))]') : 'bg-transparent border-transparent text-[var(--text-secondary,#64748b)] hover:bg-[var(--bg-hover,rgba(0,0,0,0.05))] hover:text-[var(--text-primary)]'}`)
                     : isCapsule()
                     ? (props.size === 'sm'
                        ? `px-3 py-1 rounded-full text-xs font-medium border transition-all duration-200 ${isActive() ? (props.opaque ? 'bg-[var(--product-brand,var(--brand,#07c160))] text-white font-bold border-[var(--product-brand,var(--brand,#07c160))]' : 'bg-[rgba(var(--brand-rgb,7,193,96),0.10)] text-[var(--product-brand,var(--brand,#07c160))] font-semibold border-[rgba(var(--brand-rgb,7,193,96),0.20)]') : 'bg-[#f8fafc] hover:bg-[rgba(var(--brand-rgb,7,193,96),0.06)] text-neutral-600 hover:text-[var(--product-brand,var(--brand,#07c160))] border-[var(--border,#edf0f5)]'}`
                        : `px-4 py-1.5 rounded-full text-xs md:text-sm font-medium border transition-all duration-200 ${isActive() ? (props.opaque ? 'bg-[var(--product-brand,var(--brand,#07c160))] text-white font-bold border-[var(--product-brand,var(--brand,#07c160))]' : 'bg-[rgba(var(--brand-rgb,7,193,96),0.10)] text-[var(--product-brand,var(--brand,#07c160))] font-semibold border-[rgba(var(--brand-rgb,7,193,96),0.20)]') : 'bg-[#f8fafc] hover:bg-[rgba(var(--brand-rgb,7,193,96),0.06)] text-neutral-600 hover:text-[var(--product-brand,var(--brand,#07c160))] border-[var(--border,#edf0f5)]'}`)
                     : isPills()
                    ? (props.size === 'sm'
                        ? `flex-1 min-w-fit px-2.5 h-[26px] rounded-md border transition-all duration-200 ${isActive() ? 'bg-white text-[var(--product-brand,var(--brand,#07c160))] shadow-[0_1px_2px_rgba(0,0,0,0.06)] border-[rgba(0,0,0,0.06)] font-semibold' : 'bg-transparent border-transparent text-[var(--text-secondary,#64748b)] font-medium hover:text-[var(--text-primary,#1f2329)] hover:bg-[rgba(0,0,0,0.02)]'}`
                        : `flex-1 min-w-fit px-3.5 py-1.5 rounded-lg border transition-all duration-200 ${isActive() ? 'bg-white text-[var(--product-brand,var(--brand,#07c160))] shadow-[0_1px_2px_rgba(0,0,0,0.06)] border-[rgba(0,0,0,0.06)] font-semibold' : 'bg-transparent border-transparent text-[var(--text-secondary,#64748b)] font-medium hover:text-[var(--text-primary,#1f2329)] hover:bg-[rgba(0,0,0,0.02)]'}`)
                    : (props.size === 'sm'
                        ? `px-3 py-2 border-b-2 border-solid bg-transparent transition-all ${isActive() ? 'border-[var(--product-brand,var(--brand,#07c160))] text-[var(--product-brand,var(--brand,#07c160))] font-bold' : 'border-transparent text-[var(--text-secondary,#64748b)] font-medium hover:text-[var(--text-primary,#111827)]'}`
                        : `px-4 py-2.5 border-b-2 border-solid bg-transparent transition-all ${isActive() ? 'border-[var(--product-brand,var(--brand,#07c160))] text-[var(--product-brand,var(--brand,#07c160))] font-bold' : 'border-transparent text-[var(--text-secondary,#64748b)] font-medium hover:text-[var(--text-primary,#111827)]'}`)
                  }
                  ${props.tabButtonClass || ''}
                `}
              >
                <Show when={item().icon}><span class={item().icon} /></Show>
                {item().label}
              </button>
            )
          }}
        </For>
      </ScrollRail>
      <Show when={props.items.some(i => i.children)}>
        <div class={`${isPills() ? 'mt-4' : 'mt-1'} flex-1 overflow-y-auto xm-scrollbar pr-1 pb-2 ${props.contentClass || ''}`}>
          <TabsPanelBody active={active} items={props.items} keepAlive={props.keepAlive} />
        </div>
      </Show>
    </div>
  )
}
