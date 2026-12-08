import { onCleanup, createSignal, onSettled, JSX } from '../utils/solidCompat';
export interface DraggableTilingCanvasProps {
  children: JSX.Element
  width: number
  height: number
  class?: string
}

export function DraggableTilingCanvas(props: DraggableTilingCanvasProps) {
  let containerRef!: HTMLDivElement
  let wrapperRef!: HTMLDivElement

  const tileW = () => Math.max(1, Number(props.width) || 200)
  const tileH = () => Math.max(1, Number(props.height) || 120)

  const [pos, setPos] = createSignal({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = createSignal(false)
  let lastPos = { x: 0, y: 0 }
  let startPos = { x: 0, y: 0 }
  let hasDragged = false

  const updatePos = (dx: number, dy: number) => {
    const w = tileW()
    const h = tileH()
    setPos((prev) => {
      let nx = prev.x + dx
      let ny = prev.y + dy

      // 无限滑轮逻辑：超越边界后立即轮回重置坐标
      if (nx > w) nx -= w
      if (nx < -w) nx += w
      if (ny > h) ny -= h
      if (ny < -h) ny += h

      return { x: nx, y: ny }
    })
  }

  const handlePointerDown = (e: PointerEvent) => {
    setIsDragging(true)
    hasDragged = false
    lastPos = { x: e.clientX, y: e.clientY }
    startPos = { x: e.clientX, y: e.clientY }
    containerRef.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDragging()) return
    const dx = e.clientX - lastPos.x
    const dy = e.clientY - lastPos.y
    lastPos = { x: e.clientX, y: e.clientY }
    
    // 超过3像素判定为有效拖拽，后续取消点击事件
    if (Math.abs(e.clientX - startPos.x) > 3 || Math.abs(e.clientY - startPos.y) > 3) {
      hasDragged = true
    }

    updatePos(dx, dy)
  }

  const handlePointerUp = (e: PointerEvent) => {
    setIsDragging(false)
    containerRef.releasePointerCapture(e.pointerId)
  }

  // 捕获阶段拦截点击：如果是拖拽结束，拦截掉子元素的点击动作
  const handleClickCapture = (e: MouseEvent) => {
    if (hasDragged) {
      e.stopPropagation()
      e.preventDefault()
      hasDragged = false
    }
  }

  // 鼠标滚轮滑动支持
  const handleWheel = (e: WheelEvent) => {
    e.preventDefault()
    updatePos(-e.deltaX, -e.deltaY)
  }

  // 键盘方向键漫游支持
  const handleKeyDown = (e: KeyboardEvent) => {
    const SPEED = 50
    switch(e.key) {
      case 'ArrowUp': updatePos(0, SPEED); break
      case 'ArrowDown': updatePos(0, -SPEED); break
      case 'ArrowLeft': updatePos(SPEED, 0); break
      case 'ArrowRight': updatePos(-SPEED, 0); break
    }
  }

  onSettled(() => {
    window.addEventListener('keydown', handleKeyDown)
  })

  onCleanup(() => {
    window.removeEventListener('keydown', handleKeyDown)
  })

  return (
    <div
      ref={containerRef!}
      class={`relative w-full h-full overflow-hidden select-none bg-transparent outline-none ${isDragging() ? 'cursor-grabbing' : 'cursor-grab'} ${props.class || ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClickCapture={handleClickCapture}
      onWheel={handleWheel}
      style={{ "touch-action": "none" }}
      tabindex="-1"
    >
      <div 
        ref={wrapperRef!}
        class="absolute top-1/2 left-1/2 w-0 h-0"
        style={{
          transform: `translate(${pos().x}px, ${pos().y}px)`,
          "will-change": "transform"
        }}
      >
        {[
          [-1, -1], [0, -1], [1, -1],
          [-1, 0],  [0, 0],  [1, 0],
          [-1, 1],  [0, 1],  [1, 1]
        ].map(([offsetX, offsetY]) => (
          <div
            class="absolute overflow-hidden flex items-center justify-center"
            style={{
              width: `${tileW()}px`,
              height: `${tileH()}px`,
              transform: `translate(${offsetX * tileW() - tileW() / 2}px, ${offsetY * tileH() - tileH() / 2}px)`,
            }}
          >
            {props.children}
          </div>
        ))}
      </div>
    </div>
  )
}
