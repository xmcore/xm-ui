import { createSignal, untrack, onSettled, createMemo, For, Show } from '../utils/solidCompat';
export interface ScrollNavSection {
  id: string;
  label: string;
}

export interface ScrollNavDotsProps {
  sections: ScrollNavSection[];
  class?: string;
  color?: string;
}

export function ScrollNavDots(props: ScrollNavDotsProps) {
  const [activeId, setActiveId] = createSignal('')
  let containerRef!: HTMLDivElement
  let isDragging = false
  // 持有 observer 引用以便在 onSettled 返回值中清理
  let activeObserver: IntersectionObserver | undefined

  // 改为 onSettled + 返回清理函数，避免 [NO_OWNER_CLEANUP] 警告
  onSettled(() => {
    const list = props.sections || []
    const currentActive = untrack(() => activeId())
    if (!currentActive && list.length > 0) {
      setActiveId(list[0]?.id || '')
    }

    // 断开旧 observer 防止重复绑定
    activeObserver?.disconnect()

    activeObserver = new IntersectionObserver((entries) => {
      let mostVisibleId = ''
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          mostVisibleId = entry.target.id
        }
      })
      if (mostVisibleId) {
        setActiveId(mostVisibleId)
      }
    }, {
      rootMargin: '-50% 0px -40% 0px',
    })

    window.requestAnimationFrame(() => {
      list.forEach(sec => {
        const el = document.getElementById(sec.id)
        if (el) activeObserver?.observe(el)
      })
    })

    // onSettled 直接返回清理函数（SolidJS 2.0 标准模式，不依赖 onCleanup 所有权）
    return () => activeObserver?.disconnect()
  })

  const scrollTo = (id: string) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' })
      setActiveId(id)
    }
  }

  const handlePointerDown = (e: PointerEvent) => {
    isDragging = true
    containerRef.setPointerCapture(e.pointerId)
    handlePointerMove(e)
  }

  const handlePointerUp = (e: PointerEvent) => {
    isDragging = false
    containerRef.releasePointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDragging) return
    const el = document.elementFromPoint(e.clientX, e.clientY)
    if (!el) return

    const target = el.closest('[data-section-id]')
    if (target) {
      const id = target.getAttribute('data-section-id')
      if (id && id !== untrack(() => activeId())) {
        scrollTo(id)
      }
    }
  }

  const activeIndex = () => props.sections.findIndex(s => s.id === activeId())
  const progressPercent = () => {
    const idx = Math.max(0, activeIndex())
    const max = Math.max(1, props.sections.length - 1)
    return (idx / max) * 100
  }

  return (
    <div
      ref={containerRef}
      class={`fixed right-3.5 top-1/2 -translate-y-1/2 z-[9999] hidden sm:flex flex-col gap-1 items-center touch-none py-2.5 px-1.5 bg-white border border-[#E2E8F0] rounded-full shadow-[0_4px_20px_rgba(0,0,0,0.06)] transition-all duration-200 ${props.class || ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* 轨道范围容器，浅灰柔和线条 */}
      <div class="absolute left-1/2 -translate-x-1/2 top-5 bottom-5 w-[1.5px] bg-[#E2E8F0] z-0 pointer-events-none rounded-full overflow-hidden">
        {/* 随活跃版块动态填充的高亮进度轨道线 */}
        <div
          class={`w-full pointer-events-none transition-all duration-300 ${props.color ? '' : 'bg-[var(--brand,#2563eb)]'}`}
          style={{ height: `${progressPercent()}%`, ...(props.color ? { "background-color": props.color } : {}) }}
        />
      </div>

      <For keyed={false} each={props.sections}>
        {(sec) => {
          const isActive = createMemo(() => activeId() === sec().id);
          return (
            <div
              data-section-id={sec().id}
              class="relative z-10 group cursor-pointer p-1.5 flex items-center justify-center touch-none outline-none select-none [-webkit-tap-highlight-color:transparent]"
              onClick={() => scrollTo(sec().id)}
              aria-label={sec().label}
            >
              {/* 核心小点点 */}
              <div class="relative w-2.5 h-2.5 flex items-center justify-center z-10">
                {/* 阻挡底层高亮连线的纯白实体背板，避免圆点半透明时透出底部的线 */}
                <div class="absolute inset-0 rounded-full bg-white z-0" />
                <div
                  class={`absolute inset-[1px] rounded-full transition-all duration-300 z-10 ${
                    isActive()
                      ? 'scale-[1.25] opacity-100'
                      : 'bg-[#CBD5E1] group-hover:bg-[#94A3B8] opacity-80 group-hover:opacity-100 group-hover:scale-110'
                  }`}
                  style={isActive() ? {
                    "background-color": props.color || 'var(--brand, #2563eb)',
                    "box-shadow": `0 0 8px ${props.color || 'rgba(var(--brand-rgb, 37, 99, 235), 0.5)'}`
                  } : {}}
                />
              </div>

              {/* 激活时的跳动动效 */}
              <Show when={isActive()}>
                <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                  <div
                    class={`w-3.5 h-3.5 rounded-full border opacity-0 animate-[ping_1.6s_cubic-bezier(0,0,0.2,1)_infinite] ${props.color ? '' : 'border-[var(--brand,#2563eb)]'}`}
                    style={props.color ? { "border-color": props.color } : {}}
                  />
                </div>
              </Show>

              {/* 悬停时的文字提示标签 */}
              <div class="absolute right-full mr-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none translate-x-2 group-hover:translate-x-0">
                <div class="relative bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] text-xs font-medium px-3 py-1.5 flex items-center shadow-[0_4px_16px_rgba(0,0,0,0.08)] whitespace-nowrap">
                  <span class="relative z-10">{sec().label}</span>
                  {/* 右侧小三角准确指向圆点 */}
                  <div class="absolute -right-[4px] top-1/2 -translate-y-1/2 w-[7px] h-[7px] bg-white border-r border-t border-[#E2E8F0] rotate-45 rounded-tr-[1px] z-0" />
                </div>
              </div>
            </div>
          )
        }}
      </For>
    </div>
  )
}
