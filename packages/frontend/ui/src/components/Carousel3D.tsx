import { createSignal, createMemo, type JSX, For, onSettled, onCleanup } from '../utils/solidCompat';
/**
 * Carousel3D — 3D 透视轮播原子组件 V3
 *
 * 修复:
 * - 移除拖拽覆盖层，改在 viewport 上监听手势，表单输入框可正常点击
 * - 滑动手势使用 pointer capture 确保拖出区域也能响应
 */

// import './Carousel3D.css' // 移入 onMount 以兼容 SSG/Node.js 环境

export interface Carousel3DItem {
  /** 唯一标识 */
  key: string
  /** 引导标签文字 */
  label: string
  /** 图标（可选） */
  icon?: string | JSX.Element
  /** 面板内容 */
  content: JSX.Element
}

export interface Carousel3DProps {
  /** 轮播项配置 */
  items: Carousel3DItem[]
  /** 面板固定高度 (px) */
  height?: number
  /** 品牌色 */
  brandColor?: string
  /** 初始激活索引 */
  initial?: number
  /** 受控激活索引 (响应式) */
  activeIndex?: number
  /** 切换回调 */
  onChange?: (index: number, key: string) => void
}

export function Carousel3D(props: Carousel3DProps) {
  const [internal, setInternal] = createSignal(props.initial ?? 0)
  const [dragging, setDragging] = createSignal(false)
  const [dragX, setDragX] = createSignal(0)
  const [animating, setAnimating] = createSignal(false)

  /** 受控直读 activeIndex 并归一化防越界，禁止 effect 中继（EFFECT_RELAY_TEAR） */
  const current = () => {
    const n = count()
    const raw = props.activeIndex !== undefined && Number.isFinite(props.activeIndex) ? props.activeIndex : internal()
    if (n <= 0) return 0
    return ((Math.trunc(raw) % n) + n) % n
  }

  onSettled(() => {
    import('./Carousel3D.css')
  })

  const count = createMemo(() => props.items.length)
  const height = () => props.height || 260

  const getDragStyle = (i: number) => {
    if (!dragging()) return undefined
    let baseDiff = i - current()
    const n = count()
    while (baseDiff > n / 2) baseDiff -= n
    while (baseDiff < -n / 2) baseDiff += n

    const offset = dragX() / 250
    const currentDiff = baseDiff + offset
    const absDiff = Math.abs(currentDiff)

    if (absDiff >= 1.5) {
      return {
        transform: `translate3d(0, 0, -400px) rotateY(${currentDiff > 0 ? -180 : 180}deg)`,
        opacity: 0,
        filter: 'brightness(0)'
      }
    }

    const x = currentDiff * 65
    const z = absDiff * -180
    const ry = -currentDiff * 30
    const brightness = 1 - Math.min(absDiff, 1) * 0.35
    const opacity = 1 - Math.min(absDiff, 1) * 0.5

    return {
      transform: `translate3d(${x}%, 0, ${z}px) rotateY(${ry}deg)`,
      filter: `brightness(${brightness})`,
      opacity: opacity,
    }
  }

  const goTo = (idx: number) => {
    if (animating()) return
    const normalized = ((idx % count()) + count()) % count()
    setAnimating(true)
    if (props.activeIndex === undefined) setInternal(normalized)
    props.onChange?.(normalized, props.items[normalized].key)
    setTimeout(() => setAnimating(false), 520)
  }

  // ━━ 手势处理 ━━
  // 关键: 在 viewport 上监听 pointer 事件，但不阻挡子元素（input/button）的点击
  // 只有当拖拽距离 > 8px 时才进入 swiping 模式
  let startX = 0
  let startY = 0
  let isSwiping = false
  let pointerDown = false

  const onPointerDown = (e: PointerEvent) => {
    if (animating()) return
    // 不捕获来自 input/button/select/textarea/a 的事件（让它们正常工作）
    const tag = (e.target as HTMLElement)?.tagName?.toLowerCase()
    if (['input', 'button', 'select', 'textarea', 'a'].includes(tag)) return

    startX = e.clientX
    startY = e.clientY
    isSwiping = false
    pointerDown = true
    setDragging(false)
    setDragX(0)
    
    // 捕获指针，实现“按住能拖出浏览器而不中断”的手感
    const target = e.currentTarget as HTMLElement
    if (target.setPointerCapture) {
      target.setPointerCapture(e.pointerId)
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    if (!pointerDown) return
    let dx = e.clientX - startX
    const dy = e.clientY - startY

    if (!isSwiping) {
      // 判断是否水平滑动（角度 < 30°）
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        isSwiping = true
        setDragging(true)
      } else if (Math.abs(dy) > 10) {
        // 垂直滑动，放弃手势
        pointerDown = false
        return
      }
      return
    }

    e.preventDefault()
    
    // 橡皮筋阻尼限幅，防止用户疯狂远拉扯引起错乱
    const maxDrag = 280
    if (dx > maxDrag) dx = maxDrag + (dx - maxDrag) * 0.2
    if (dx < -maxDrag) dx = -maxDrag + (dx + maxDrag) * 0.2
    
    setDragX(dx)
  }

  const onPointerUp = (e: PointerEvent) => {
    if (!pointerDown) return
    pointerDown = false

    const target = e.currentTarget as HTMLElement
    if (target.releasePointerCapture) {
      try { target.releasePointerCapture(e.pointerId) } catch(err) {}
    }

    if (isSwiping) {
      const dx = dragX()
      setDragX(0)
      setDragging(false)
      if (Math.abs(dx) > 50) {
        if (dx < 0) goTo(current() + 1)
        else goTo(current() - 1)
      }
    } else {
      setDragging(false)
      setDragX(0)
    }
  }

  const onWheel = (e: WheelEvent) => {
    if (animating() || pointerDown) return
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
    if (Math.abs(delta) > 15) {
      if (delta > 0) goTo(current() + 1)
      else goTo(current() - 1)
    }
  }

  // 全局安全网
  if (typeof window !== 'undefined') {
    const handleUp = () => {
      if (pointerDown || dragging()) {
        pointerDown = false
        setDragging(false)
        setDragX(0)
      }
    }
    window.addEventListener('pointerup', handleUp)
    onCleanup(() => window.removeEventListener('pointerup', handleUp))
  }

  return (
    <div
      class="xm-carousel3d"
      style={{
        '--c3d-height': `${height()}px`,
        '--c3d-brand': props.brandColor || '#1DDDCB',
      } as Record<string, string>}
    >
      {/* 
        视窗 — 在这里监听手势事件
        手势只在 swiping=true 时生效，不影响内部表单的点击
      */}
      <div
        class="xm-c3d-viewport"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onWheel={onWheel}
      >
        {/* 3D 面板舞台 */}
        <div class="xm-c3d-stage" style={{
          background: dragging() ? 'rgba(0,0,0,0.04)' : 'transparent',
          transition: 'background 0.4s ease'
        }}>
          <For keyed={false} each={props.items}>
            {(item, i) => {
              const position = createMemo(() => {
                const diff = i - current()
                if (diff === 0) return 'center'
                if (diff === 1 || diff === -(count() - 1)) return 'right'
                if (diff === -1 || diff === (count() - 1)) return 'left'
                return 'hidden'
              });

              return (
                <div
                  class={`xm-c3d-slide xm-c3d-${position()}`}
                  class={{ 'xm-c3d-dragging': dragging() }}
                  style={{
                    transform: getDragStyle(i)?.transform,
                    filter: getDragStyle(i)?.filter,
                    opacity: getDragStyle(i)?.opacity,
                  }}
                >
                  {item().content}
                </div>
              )
            }}
          </For>
        </div>

      </div>

      {/* 底部药丸指示器 */}
      <div class="xm-c3d-dots">
        <For keyed={false} each={props.items}>
          {(_, i) => (
            <button
              class="xm-c3d-dot"
              class={{ 'xm-c3d-dot-active': i === current() }}
              onClick={() => goTo(i)}
              title={props.items[i].label}
            />
          )}
        </For>
      </div>
    </div>
  )
}
