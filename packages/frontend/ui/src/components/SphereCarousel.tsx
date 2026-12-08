import { createSignal, createMemo, type JSX, For, createEffect, Show, createTrackedEffect } from '../utils/solidCompat';
import { buildSphereGrid } from './SphereCarousel.helpers';
import { SphereEdgeNav } from './SphereEdgeNav';
import { useSphereControls } from './useSphereControls';
import { useSphereMotion } from './useSphereMotion';
import './SphereCarousel.css';

export interface SphereCarouselItem<T = any> {
  id?: string | number
  data: T
}

export interface SphereCarouselProps<T = any> {
  /** 传入的业务数据数组 */
  items: T[]
  /** 是否显示鼠标靠近边缘时的方向箭头提示 */
  showEdgeHints?: boolean
  /** 是否处于动画冲刺/拉远状态 */
  transitioning?: boolean
  /** 提供外界的当前搜索词，当变化时重置速度 */
  searchQuery?: () => string
  /** 自定义容器样式类名 */
  class?: string
  /** 插槽：渲染每一个 3D 面板内容的函数 */
  renderItem: (item: T) => JSX.Element
}

/**
 * ═══ 3D 球形透视交互矩阵组件 ═══
 * 旋转姿态不进信号，每帧只写一次球体节点，卡片不跟拖动重算。
 */
export function SphereCarousel<T>(props: SphereCarouselProps<T>) {
  let containerRef: HTMLDivElement | undefined
  let rotatorRef: HTMLDivElement | undefined
  const [isHovering, setIsHovering] = createSignal(false)
  const [keys, setKeys] = createSignal({ up: false, down: false, left: false, right: false })
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768
  const [zoomLevel, setZoomLevel] = createSignal(isMobile ? 0.45 : 1)
  const [transitionSpin, setTransitionSpin] = createSignal({ x: 0, y: 0 })
  const [isMouseIdle, setIsMouseIdle] = createSignal(false)
  const pinchGuard = { fn: () => false }

  const displayItems = createMemo(() => buildSphereGrid(props.items || []))

  const motion = useSphereMotion({
    rotator: () => rotatorRef,
    getZoom: zoomLevel,
    getTransitioning: () => props.transitioning,
    getTransitionSpin: transitionSpin,
    getHovering: isHovering,
    setIsHovering,
    getMouseIdle: isMouseIdle,
    getKeys: keys,
    isPinching: () => pinchGuard.fn(),
  })

  let prevTransitioning = false
  createEffect(
    () => props.transitioning,
    (cur) => {
      const prev = prevTransitioning
      prevTransitioning = Boolean(cur)
      if (cur === true && prev === false) {
        setTransitionSpin({
          x: (Math.random() > 0.5 ? 1 : -1) * (1.5 + Math.random() * 2),
          y: (Math.random() - 0.5) * 2
        })
      } else if (cur === false && prev === true) {
        motion.setDrag(d => ({
          ...d,
          x: Math.random() * 360,
          y: (Math.random() - 0.5) * 80,
          vX: 0, vY: 0
        }))
      }
    }
  )

  const { getIsPinching } = useSphereControls({
    containerRef: () => containerRef,
    zoomLevel,
    setZoomLevel,
    setDrag: motion.setDrag,
    setKeys,
    setIsMouseIdle,
  })
  pinchGuard.fn = getIsPinching

  createTrackedEffect(() => {
    const q = props.searchQuery?.()?.trim()?.toLowerCase()
    if (q) motion.setDrag(d => ({ ...d, vX: 0, vY: 0 }))
  })

  const onWheel = (e: WheelEvent) => {
    setZoomLevel(z => Math.max(0.1, Math.min(3.0, z - e.deltaY * 0.001)))
  }
  const onDoubleClick = () => {
    if (typeof window !== 'undefined') {
      motion.setDrag(d => ({ ...d, x: 0, y: 0, vX: 0, vY: 0, isDragging: false }))
      setZoomLevel(window.innerWidth < 768 ? 0.45 : 1)
    }
  }

  const getTransitionZ = () => {
    if (typeof window !== 'undefined') {
      return props.transitioning ? (window.innerWidth < 768 ? -4500 : -3500) : 0
    }
    return 0
  }

  return (
    <div
      ref={containerRef}
      class={`absolute inset-0 w-full h-full overflow-hidden select-none touch-none bg-transparent ${
        motion.isDragging() ? 'cursor-grabbing sphere-dragging' : 'cursor-grab'
      } ${props.class || ''}`}
      onPointerDown={motion.onPointerDown}
      onPointerMove={motion.onPointerMove}
      onPointerUp={motion.onPointerUp}
      onPointerCancel={motion.onPointerCancel}
      onPointerLeave={motion.onPointerLeave}
      onWheel={onWheel}
      onDblClick={onDoubleClick}
      style={{ perspective: '1600px', isolation: 'isolate' }}
    >
      <div
        class="absolute inset-0 z-50 pointer-events-none opacity-90"
        style={{ background: 'radial-gradient(circle at center, transparent 20%, #000 120%)' }}
      />
      <div
        class="absolute inset-0 z-[5] pointer-events-none opacity-40"
        style={{ background: 'radial-gradient(circle at center, rgba(96,165,250,0.08) 0%, transparent 55%)' }}
      />

      <Show when={props.showEdgeHints !== false}>
        <SphereEdgeNav
          mousePos={motion.mousePos}
          onBoost={(vX, vY) => motion.setDrag(d => ({ ...d, vX: d.vX + vX, vY: d.vY + vY }))}
        />
      </Show>

      <div
        class="absolute inset-0 z-40 pointer-events-none transition-transform duration-[800ms] ease-[cubic-bezier(0.25,1,0.2,1)]"
        style={{
          'transform-style': 'preserve-3d',
          transform: `translateZ(${getTransitionZ()}px)`
        }}
      >
        <div
          ref={rotatorRef}
          class="absolute left-1/2 top-1/2 pointer-events-none sphere-rotator"
          style={{ 'transform-style': 'preserve-3d', 'will-change': 'transform' }}
        >
          <For keyed={false} each={displayItems()}>
            {(grid) => (
              <div
                class="sphere-card absolute left-1/2 top-1/2 pointer-events-auto hover:scale-110 transition-transform duration-200"
                onMouseEnter={() => {
                  const mx = motion.mousePos().x
                  const my = motion.mousePos().y
                  if (!motion.isDragging() && Math.abs(mx) <= 0.68 && Math.abs(my) <= 0.68) {
                    setIsHovering(true)
                  }
                }}
                onMouseLeave={() => setIsHovering(false)}
                style={{
                  width: '340px',
                  height: '220px',
                  'margin-left': '-170px',
                  'margin-top': '-110px',
                  transform: `rotateY(${-grid().lon}deg) rotateX(${grid().lat}deg) translateZ(-1600px)`,
                  'transform-style': 'preserve-3d',
                  'backface-visibility': 'hidden',
                  '-webkit-backface-visibility': 'hidden',
                }}
              >
                {typeof props.renderItem === 'function' ? props.renderItem(grid().item) : String(grid().item ?? '')}
              </div>
            )}
          </For>
        </div>
      </div>
    </div>
  )
}
