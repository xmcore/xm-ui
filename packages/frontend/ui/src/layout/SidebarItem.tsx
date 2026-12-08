import { useContext, createEffect as solidCreateEffect, untrack, JSX, Show, createMemo, onSettled } from '../utils/solidCompat';
import { A } from '../components/XmRouter';
import { useLocation } from '@solidjs/router';
import { SidebarContext } from './Sidebar';
import { saveSidebarActiveState } from './sidebarStorage';
export interface SidebarItemProps {
  id?: string
  icon: string
  name?: string
  label?: string
  path?: string
  badge?: JSX.Element | (() => JSX.Element) | number | string
  isActive?: boolean | (() => boolean)
  active?: boolean | (() => boolean)
  onClick?: (e: MouseEvent) => void
  class?: string
  /** 是否开启透明通透模式 */
  transparent?: boolean
}

export function SidebarItem(props: SidebarItemProps) {
  let location: any
  try {
    location = useLocation()
  } catch {
    location = { pathname: typeof window !== 'undefined' ? window.location.pathname : '' }
  }
  const sidebarCtx = useContext(SidebarContext)
  const collapsed = createMemo(() => sidebarCtx?.collapsed?.() ?? false)
  const isGlass = createMemo(() => Boolean(props.transparent || sidebarCtx?.glass?.()))
  let liRef: HTMLLIElement | undefined
  /** 仅在 false→true 时居中一次，避免菜单重建/订阅 tick 触发重复滚动闪烁 */
  let wasActive = false

  const safeName = () => props?.name || props?.label || ''
  const safeIcon = () => props?.icon || ''
  const safePath = () => props?.path || ''

  const getBase = () => {
    const b = (import.meta.env.BASE_URL || import.meta.env.VITE_BASE || '').trim().replace(/\/$/, '')
    return b === '/' ? '' : b
  }

  const isActive = createMemo(() => {
    const rawActive = props?.isActive !== undefined ? props.isActive : props?.active
    if (rawActive !== undefined) {
      return typeof rawActive === 'function'
        ? Boolean((rawActive as any)(location?.pathname || ''))
        : Boolean(rawActive)
    }
    const itemPath = safePath()
    if (!itemPath) return false
    let pathname = location?.pathname || ''
    const base = getBase()
    if (base && pathname.startsWith(base)) {
      pathname = pathname.slice(base.length) || '/'
    }
    if (itemPath === '/') return pathname === '/'
    return pathname.startsWith(itemPath)
  })

  /**
   * 向上遍历 DOM 树，找到真正产生溢出滚动的祖先容器，并将当前菜单项居中。
   * 已在视口中线附近则跳过，杜绝重复 scrollTo 造成侧栏闪烁。
   */
  const scrollToCenter = () => {
    if (typeof window === 'undefined') return
    requestAnimationFrame(() => {
      const el = liRef
      if (!el) return

      let scrollParent: HTMLElement | null = null
      let cur: HTMLElement | null = el.parentElement
      while (cur) {
        const ov = window.getComputedStyle(cur).overflowY
        const isScrollable =
          ov === 'auto' ||
          ov === 'scroll' ||
          cur.classList.contains('custom-scrollbar-viewport') ||
          cur.classList.contains('xm-scrollbar')

        if (isScrollable) {
          if (cur.scrollHeight > cur.clientHeight + 4) {
            scrollParent = cur
            break
          }
          if (!scrollParent) scrollParent = cur
        }

        if (
          (cur.tagName === 'NAV' || cur.tagName === 'ASIDE') &&
          cur.scrollHeight > cur.clientHeight + 4
        ) {
          scrollParent = cur
          break
        }

        cur = cur.parentElement
      }

      if (!scrollParent) return

      const pRect = scrollParent.getBoundingClientRect()
      const eRect = el.getBoundingClientRect()
      const diff = (eRect.top + eRect.height / 2) - (pRect.top + pRect.height / 2)

      // 阈值放大：布局微抖（角标/字重）不再触发滚动
      if (Math.abs(diff) > 28) {
        const maxScroll = Math.max(0, scrollParent.scrollHeight - scrollParent.clientHeight)
        scrollParent.scrollTo({
          top: Math.max(0, Math.min(maxScroll, scrollParent.scrollTop + diff)),
          behavior: 'auto',
        })
      }
    })
  }

  solidCreateEffect(
    () => isActive(),
    (active: boolean) => {
      if (!active) {
        wasActive = false
        return
      }
      if (wasActive) return
      wasActive = true
      untrack(() => scrollToCenter())
    },
    undefined
  )

  const isNestedActionClick = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null
    if (!target) return false
    /** 角标/二次确认等嵌在菜单链接内的交互，禁止触发路由跳转 */
    return Boolean(
      target.closest(
        'button, .xm-popconfirm-popup, .xm-icon-btn, .interactive-action, [data-sidebar-action]',
      ),
    )
  }

  // Popconfirm 在内层捕获阶段 stopPropagation，冒泡阶段的 onClick 到不了 <a>。
  // 不 preventDefault 时浏览器仍会走 <a href> 的默认动作，当前页被整页刷新。
  onSettled(() => {
    const el = liRef
    if (!el) return
    const guard = (e: MouseEvent) => {
      if (isNestedActionClick(e)) e.preventDefault()
    }
    el.addEventListener('click', guard, true)
    return () => el.removeEventListener('click', guard, true)
  })

  const handleClick = (e: MouseEvent) => {
    if (isNestedActionClick(e)) {
      e.preventDefault()
      e.stopPropagation()
      return
    }
    // 🛡️ 性能优化：移除了此处的同步 scrollToCenter(false)
    // 之前同步在此调用 getComputedStyle 与 getBoundingClientRect 触发了 Chromium
    // [Violation] Forced reflow while executing JavaScript took 32ms
    // 当前菜单激活后的平滑居中已由上方的 solidCreateEffect 自动接管，并由 requestAnimationFrame 调度
    const p = safePath()
    if (p && p !== '#') {
      saveSidebarActiveState({ path: p, name: safeName(), key: props.id || safeName() })
    }
    if (props.onClick) {
      props.onClick(e)
    }
  }

  return (
    <li ref={liRef}>
      <A
        href={safePath() || '#'}
        title={collapsed() ? safeName() : undefined}
        aria-current={isActive() ? 'page' : undefined}
        onClick={handleClick}
        class={`flex items-center rounded-xl transition-colors relative box-border overflow-hidden text-sm group cursor-pointer ${
          collapsed() ? 'w-9 h-9 justify-center p-0 mx-auto' : 'w-full px-3 py-2.5 gap-3'
        } ${props.class || ''} ${
          isActive()
            ? (isGlass()
                ? '!text-white bg-[rgba(255,255,255,0.2)] font-bold shadow-[inset_2px_0_0_0_#ffffff] hover:!text-white backdrop-blur-sm'
                : 'text-[var(--brand)] bg-[var(--bg-hover)] font-bold shadow-[inset_1px_0_0_0_var(--brand)]')
            : (isGlass()
                ? '!text-[rgba(255,255,255,0.88)] hover:!text-white hover:bg-[rgba(255,255,255,0.12)] font-medium'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] font-medium')
        }`}
      >
        <div
          class={`${safeIcon()} text-lg shrink-0 transition-colors ${
            isActive()
              ? (isGlass()
                  ? 'text-white'
                  : 'text-[var(--brand)]')
              : (isGlass()
                  ? 'text-[rgba(255,255,255,0.85)] group-hover:text-white'
                  : 'text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]')
          }`}
        />
        <Show when={!collapsed()}>
          <div class="flex-1 min-w-0 flex items-center justify-between gap-2">
            <span
              class={`truncate leading-snug transition-colors ${
                isGlass() ? '!text-inherit group-hover:!text-white' : ''
              }`}
            >
              {safeName()}
            </span>
            <Show when={props.badge !== undefined && props.badge !== null && props.badge !== false && props.badge !== 0}>
              <div class="shrink-0 leading-none">
                {(() => {
                  const raw = typeof props.badge === 'function' ? (props.badge as any)() : props.badge;
                  if (raw === undefined || raw === null || raw === false || raw === 0) return null;
                  if (typeof raw === 'number' || typeof raw === 'string') {
                    const display = typeof raw === 'number' && raw > 99 ? '99+' : raw;
                    return (
                      <span class="inline-flex items-center justify-center px-1.5 py-0.2 text-[10px] font-bold rounded-full bg-[var(--brand,#3b82f6)] text-white min-w-4 text-center leading-normal">
                        {display}
                      </span>
                    );
                  }
                  return raw;
                })()}
              </div>
            </Show>
          </div>
        </Show>
      </A>
    </li>
  )
}
