import { onCleanup, JSX, For, Show } from '../utils/solidCompat';
/**
 * ScrollContainer — 水平滚动容器
 *
 * 通用原子组件，当内容溢出时自动支持水平滚动。
 * 支持两种用法:
 *   1. 插槽模式: 直接放子元素
 *   2. 数据驱动模式: 传入 items + renderItem 动态渲染列表
 *
 * @example
 * // 插槽模式
 * <ScrollContainer>
 *   <div>Tab1</div>
 *   <div>Tab2</div>
 * </ScrollContainer>
 *
 * // 数据驱动模式
 * <ScrollContainer items={menuList} renderItem={(item) => <span>{item.label}</span>} />
 *
 * 桌面端按住横向拖动时，在 document 上跟踪指针，鼠标移出容器甚至移出可滚动区仍可继续拖动。
 */

export interface ScrollContainerProps<T = any> {
  /** 插槽子元素 */
  children?: JSX.Element
  /** 数据驱动模式: 列表数据 */
  items?: T[]
  /** 数据驱动模式: 渲染函数 */
  renderItem?: (item: T, index: number) => JSX.Element
  /** 列表项间距（默认 gap-1） */
  gap?: string
  /** 容器自定义 class */
  class?: string
  /** 内容容器自定义 class */
  contentClass?: string
  /** 是否隐藏滚动条（默认 true） */
  hideScrollbar?: boolean
  /** 原生 scroll 事件（Cover Flow / Tabs  proximity 等场景） */
  onScroll?: (e: Event) => void
  /** 获取外层可滚动节点 ref */
  ref?: (el: HTMLDivElement) => void
}

/**
 * 🧮 通用人机工学居中算法：将指定子元素平滑滚动至 ScrollContainer 容器的水平正中央，自动露出两端上下文
 * @param targetElement 目标子元素
 * @param behavior 滚动行为，默认 'smooth'
 */
export function scrollItemIntoContainerCenter(targetElement: HTMLElement | null | undefined, behavior: ScrollBehavior = 'smooth') {
  if (!targetElement) return;
  const container = (targetElement.closest('.xm-scroll-rail-viewport') || targetElement.closest('.xm-scroll-container')) as HTMLElement;
  if (container && container.clientWidth > 0) {
    const containerRect = container.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();
    const relativeOffset = targetRect.left - containerRect.left;
    const targetScrollLeft = container.scrollLeft + relativeOffset - (container.clientWidth / 2) + (targetRect.width / 2);
    container.scrollTo({
      left: Math.max(0, targetScrollLeft),
      behavior
    });
  }
}

const DRAG_SPEED = 1.5

export function ScrollContainer<T = any>(props: ScrollContainerProps<T>) {
  let containerRef!: HTMLDivElement
  /** 解除 document 级拖动监听（组件卸载或一次拖动结束） */
  let detachDocumentDrag: (() => void) | null = null
  let wheelEl: HTMLDivElement | undefined
  let wheelHandler: ((e: WheelEvent) => void) | undefined

  const hideScrollbar = () => props.hideScrollbar !== false

  const endDocumentDrag = () => {
    detachDocumentDrag?.()
    detachDocumentDrag = null
  }

  const detachWheel = () => {
    if (wheelEl && wheelHandler) {
      wheelEl.removeEventListener('wheel', wheelHandler)
    }
    wheelEl = undefined
    wheelHandler = undefined
  }

  const attachWheel = (el: HTMLDivElement) => {
    detachWheel()
    wheelEl = el
    wheelHandler = (e: WheelEvent) => {
      if (e.deltaY === 0 || el.scrollWidth <= el.clientWidth) return
      const maxScroll = el.scrollWidth - el.clientWidth
      const atStart = el.scrollLeft <= 0 && e.deltaY < 0
      const atEnd = el.scrollLeft >= maxScroll - 1 && e.deltaY > 0
      if (atStart || atEnd) return
      el.scrollLeft += e.deltaY
      e.preventDefault()
    }
    el.addEventListener('wheel', wheelHandler, { passive: false })
  }

  onCleanup(() => {
    detachWheel()
    endDocumentDrag()
  })

  const handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0) return
    // 触摸保留系统原生 overflow-x 惯性滚动，仅鼠标/笔做「按住拖动」
    if (e.pointerType === 'touch') return
    if (!containerRef) return

    endDocumentDrag()
    const pointerId = e.pointerId
    const startX = e.clientX
    const startScroll = containerRef.scrollLeft
    let hasMoved = false

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      const delta = ev.clientX - startX
      if (Math.abs(delta) > 8) {
        hasMoved = true
      }
      ev.preventDefault()
      const walk = delta * DRAG_SPEED
      containerRef.scrollLeft = startScroll - walk
    }

    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      endDocumentDrag()

      // 拖拽防误触：若移动超过阈值，阻止随后的单击事件
      if (hasMoved) {
        const preventClick = (clickEv: MouseEvent) => {
          clickEv.stopPropagation()
          clickEv.preventDefault()
        }
        window.addEventListener('click', preventClick, { capture: true, once: true })
      }
    }

    document.addEventListener('pointermove', onMove, { capture: true })
    document.addEventListener('pointerup', onUp, { capture: true })
    document.addEventListener('pointercancel', onUp, { capture: true })
    detachDocumentDrag = () => {
      document.removeEventListener('pointermove', onMove, { capture: true })
      document.removeEventListener('pointerup', onUp, { capture: true })
      document.removeEventListener('pointercancel', onUp, { capture: true })
    }
  }

  return (
    <div
      ref={(el) => {
        containerRef = el
        props.ref?.(el)
        attachWheel(el)
      }}
      class={`xm-scroll-container overflow-x-auto select-none cursor-grab active:cursor-grabbing min-w-0 ${
        hideScrollbar()
          ? 'xm-scrollbar-hide [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar-button]:hidden'
          : ''
      } ${props.class || ''}`}
      onPointerDown={handlePointerDown}
      onScroll={(e) => props.onScroll?.(e)}
      style={{
        'scrollbar-width': hideScrollbar() ? 'none' : 'auto',
        '-ms-overflow-style': hideScrollbar() ? 'none' : 'auto',
        'overflow-y': 'hidden',
        'touch-action': 'pan-x',
        '-webkit-overflow-scrolling': 'touch',
      }}
    >
      <style>{`
        .xm-scroll-container::-webkit-scrollbar,
        .xm-scroll-container::-webkit-scrollbar-button,
        .xm-scroll-container::-webkit-scrollbar-thumb,
        .xm-scroll-container::-webkit-scrollbar-track,
        .xm-scroll-container::-webkit-scrollbar-corner {
          display: ${hideScrollbar() ? 'none' : 'block'} !important;
          width: 0 !important;
          height: 0 !important;
          background: transparent !important;
        }
      `}</style>
      <div class={`flex items-center whitespace-nowrap ${props.gap || 'gap-1'} ${props.contentClass || ''}`}>
        <Show when={props.children}>
          {props.children}
        </Show>
        <Show when={props.items && props.renderItem}>
          <For keyed={false} each={props.items}>
            {(item, index) => props.renderItem!(item, index)}
          </For>
        </Show>
      </div>
    </div>
  )
}
