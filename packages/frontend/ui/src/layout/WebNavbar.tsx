import { createSignal, type JSX, onSettled, Show, For } from '../utils/solidCompat';
import { isDark, toggleTheme } from '@xmcore/theme';
/**
 * WebNavbar — Web 端统一导航栏
 * 布局: [Logo+名称] — [数据菜单或插槽] — [右侧Slot + 主题切换]
 * ── 内置功能 ──
 * 1. 内置吸顶与滚动玻璃态（监听 window.scrollY 并切换 opacity/blur）
 * 2. 支持通过 menuItems 配置数据驱动多级（一、二、三及无限级）递归下拉菜单
 * 3. 兼容传统的 navLinks JSX 插槽，保证向下兼容
 */

export interface MenuItem {
  label: string
  href?: string
  onClick?: (e: MouseEvent) => void
  children?: MenuItem[]
}

export interface WebNavbarProps {
  productName?: string
  productVersion?: string
  productLogo?: JSX.Element
  productUrl?: string
  brandOnly?: boolean
  hideThemeToggle?: boolean
  hideAbout?: boolean
  navLinks?: JSX.Element
  rightSlot?: JSX.Element
  /** 是否开启吸顶及滚动毛玻璃效果，默认为 true */
  sticky?: boolean
  /** 数据驱动的菜单项，支持一、二、三及多级结构 */
  menuItems?: MenuItem[]
}

export function WebNavbar(props: WebNavbarProps) {
  // 是否吸顶
  const isSticky = () => props.sticky !== false
  const [scrolled, setScrolled] = createSignal(false)

  onSettled(() => {
    if (!isSticky()) return
    const handleScroll = () => {
      setScrolled(window.scrollY > 30)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()
    return () => {
      window.removeEventListener('scroll', handleScroll)
    };
  })

  return (
    <nav
      class="w-xm-navbar transition-all duration-500"
      style={{
        display: 'flex',
        'align-items': 'center',
        'justify-content': 'space-between',
        height: '56px',
        padding: '0 24px',
        'user-select': 'none',
        direction: 'ltr', // 防止 RTL 语言导致布局翻转
        ...(isSticky()
          ? {
              position: 'fixed',
              top: '0',
              left: '0',
              right: '0',
              'z-index': '100',
              background: scrolled() ? (isDark() ? 'rgba(6, 8, 16, 0.85)' : 'rgba(255, 255, 255, 0.95)') : 'transparent',
              'backdrop-filter': scrolled() ? 'blur(20px) saturate(180%)' : 'none',
              '-webkit-backdrop-filter': scrolled() ? 'blur(20px) saturate(180%)' : 'none',
              'border-bottom': scrolled() ? (isDark() ? '1px solid rgba(255, 255, 255, 0.06)' : '1px solid rgba(0, 0, 0, 0.08)') : '1px solid transparent',
              'box-shadow': scrolled() ? (isDark() ? '0 4px 30px rgba(0,0,0,0.5)' : '0 4px 20px rgba(0,0,0,0.06)') : 'none',
            }
          : {
              background: 'transparent',
            }),
      }}
    >
      {/* 左：品牌 */}
      <div style={{ display: 'flex', 'align-items': 'center', gap: '12px', height: '100%', 'flex-shrink': '0' }}>
        <Show when={props.productLogo}>
          <div style={{
            'flex-shrink': '0',
            display: 'flex',
            'align-items': 'center',
            'justify-content': 'center',
            height: '100%',
          }}>{props.productLogo}</div>
        </Show>
        <span style={{
          'font-weight': '700',
          'font-size': '18px',
          color: isDark() ? '#ffffff' : 'var(--text-primary)',
          'letter-spacing': '1px',
          'line-height': '1',
          'white-space': 'nowrap',
          'flex-shrink': '0',
        }}>{props.productName}</span>
      </div>

      {/* 中：导航菜单（支持配置式多级菜单，兼容传统 JSX navLinks） */}
      <div style={{ display: 'flex', 'align-items': 'center', gap: '24px' }}>
        <Show 
          when={props.menuItems && props.menuItems.length > 0}
          fallback={
            <Show when={props.navLinks}>
              {props.navLinks}
            </Show>
          }
        >
          <div class="hidden md:flex items-center gap-6">
            <For keyed={false} each={props.menuItems}>
              {(item) => (
                <DropdownItem item={item()} isSub={false} />
              )}
            </For>
          </div>
        </Show>
      </div>

      {/* 右：功能区 */}
      <div style={{ display: 'flex', 'align-items': 'center', gap: '12px' }}>
        {props.rightSlot}

        <Show when={!props.hideThemeToggle}>
          <button
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              'align-items': 'center',
              'justify-content': 'center',
              'border-radius': '8px',
              color: 'rgba(255,255,255,0.6)',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onClick={toggleTheme}
            title={isDark() ? '切换亮色' : '切换暗色'}
          >
            <span class={isDark() ? 'i-carbon-sun' : 'i-carbon-moon'} style={{ 'font-size': '20px' }}></span>
          </button>
        </Show>
      </div>
    </nav>
  )
}

// 递归下拉菜单子节点组件，完美支持一、二、三及无限多级结构
const DropdownItem = (props: { item: MenuItem; isSub: boolean }) => {
  const hasChildren = () => props.item.children && props.item.children.length > 0

  return (
    <div 
      class="group/menu relative py-2"
      style={{ display: 'inline-block' }}
    >
      <a
        href={props.item.href || 'javascript:void(0)'}
        onClick={(e) => props.item.onClick?.(e)}
        class={`text-xs font-semibold flex items-center gap-1 transition-all duration-300 no-underline cursor-pointer ${
          props.isSub 
            ? 'px-4 py-2 hover:bg-[rgba(255,255,255,0.05)] rounded-lg text-[rgba(255,255,255,0.7)] hover:text-white whitespace-nowrap min-w-[120px] justify-between' 
            : 'text-[rgba(255,255,255,0.6)] hover:text-white'
        }`}
      >
        <span>{props.item.label}</span>
        <Show when={hasChildren()}>
          <span 
            class={props.isSub ? 'i-carbon-chevron-right text-[10px] opacity-60' : 'i-carbon-chevron-down text-[10px] opacity-60'} 
          />
        </Show>
      </a>

      <Show when={hasChildren()}>
        <div 
          class={`absolute hidden group-hover/menu:block z-50 backdrop-blur-2xl bg-[rgba(15,17,21,0.92)] border border-[rgba(255,255,255,0.08)] rounded-xl p-1.5 shadow-2xl ${
            props.isSub ? 'top-0 left-full ml-1' : 'top-full left-0 mt-1'
          }`}
          style={{ "min-width": "160px" }}
        >
          <For keyed={false} each={props.item.children}>
            {(child) => (
              <DropdownItem item={child()} isSub={true} />
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
