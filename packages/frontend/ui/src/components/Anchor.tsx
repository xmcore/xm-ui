import { createSignal, onSettled, For, Show } from '../utils/solidCompat';
export interface AnchorLinkItem {
  key: string
  href: string
  title: string
  children?: AnchorLinkItem[]
}

export interface AnchorProps {
  items: AnchorLinkItem[]
  /** 滚动的容器，默认为 window */
  target?: () => HTMLElement | Window
  /** 滚动偏移量，默认 0 */
  offsetTop?: number
  /** 边界阈值，默认 5 */
  bounds?: number
  class?: string
}

export function Anchor(props: AnchorProps) {
  const [activeLink, setActiveLink] = createSignal('')
  const offset = () => props.offsetTop ?? 0
  const bounds = () => props.bounds ?? 5

  const getContainer = (): HTMLElement | Window => {
    return props.target ? props.target() : window
  }

  const handleScroll = () => {
    const container = getContainer()
    let active = ''
    
    // 获取所有的 target 元素
    const links = props.items.flatMap(item => [item, ...(item.children || [])])
    
    const minTop = Infinity

    for (const link of links) {
      if (!link.href.startsWith('#')) continue
      const targetEl = document.getElementById(link.href.slice(1))
      if (!targetEl) continue

      let top = 0
      if (container === window) {
        top = targetEl.getBoundingClientRect().top - offset()
      } else {
        const containerRect = (container as HTMLElement).getBoundingClientRect()
        top = targetEl.getBoundingClientRect().top - containerRect.top - offset()
      }

      // 如果目标元素顶部接近或超出容器顶部，且是最接近的
      if (top <= bounds() && Math.abs(top) < minTop) {
        active = link.href
      }
    }

    if (active) {
      setActiveLink(active)
    } else if (links.length > 0) {
      setActiveLink(links[0].href)
    }
  }

  const handleClick = (e: MouseEvent, href: string) => {
    e.preventDefault()
    if (!href.startsWith('#')) return

    const targetEl = document.getElementById(href.slice(1))
    if (!targetEl) return

    const container = getContainer()
    let targetTop = 0

    if (container === window) {
      const scrollEl = document.documentElement || document.body
      targetTop = targetEl.getBoundingClientRect().top + scrollEl.scrollTop - offset()
      window.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      })
    } else {
      const containerEl = container as HTMLElement
      targetTop = targetEl.getBoundingClientRect().top - containerEl.getBoundingClientRect().top + containerEl.scrollTop - offset()
      containerEl.scrollTo({
        top: targetTop,
        behavior: 'smooth'
      })
    }
    setActiveLink(href)
  }

  onSettled(() => {
    const container = getContainer()
    container.addEventListener('scroll', handleScroll)
    // 初始计算一次
    handleScroll()
    
    return () => {
      container.removeEventListener('scroll', handleScroll)
    };
  })

  // 计算高亮滑块的位置
  const getActiveIndex = () => {
    const links = props.items.flatMap(item => [item, ...(item.children || [])])
    return links.findIndex(link => link.href === activeLink())
  }

  return (
    <div class={`relative pl-4 border-l border-[var(--border)] ${props.class || ''}`}>
      {/* 滚动高亮指示条 */}
      <Show when={getActiveIndex() !== -1}>
        <div
          class="absolute left-0 w-[2px] bg-[var(--product-brand)] transition-all duration-300"
          style={{
            height: '24px',
            transform: `translateY(${getActiveIndex() * 32}px)`,
          }}
        />
      </Show>

      <div class="flex flex-col gap-2">
        <For keyed={false} each={props.items}>
          {(item) => (
            <div class="flex flex-col gap-1">
              <a
                href={item().href}
                onClick={(e) => handleClick(e, item().href)}
                class={`h-6 flex items-center text-sm font-medium transition-colors duration-200 ${
                  activeLink() === item().href
                    ? 'text-[var(--product-brand)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item().title}
              </a>
              
              {/* 子级别锚点 */}
              <Show when={item().children && item().children.length > 0}>
                <div class="pl-4 flex flex-col gap-1 border-l border-[var(--border-subtle)] mt-1">
                  <For keyed={false} each={item().children}>
                    {(subItem) => (
                      <a
                        href={subItem().href}
                        onClick={(e) => handleClick(e, subItem().href)}
                        class={`h-6 flex items-center text-xs transition-colors duration-200 ${
                          activeLink() === subItem().href
                            ? 'text-[var(--product-brand)] font-semibold'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]'
                        }`}
                      >
                        {subItem().title}
                      </a>
                    )}
                  </For>
                </div>
              </Show>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}
