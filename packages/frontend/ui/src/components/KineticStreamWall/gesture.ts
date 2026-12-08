export interface GestureCallbacks {
  onColumnScroll: (colIndex: number, deltaY: number) => void
  onColumnDrag: (colIndex: number, localDeltaY: number, velocity: number) => void
  onFlick: (colIndex: number, flickVelocity: number) => void
  onLoadMoreTrigger: () => void
  getHoveredCol: () => number
  /** 按下瞬间命中列（避免未 mousemove 时 activeCol=-1 导致竖拖失效） */
  pickColAt?: (x: number, y: number) => number
  onCompassActivate?: (x: number, y: number) => void
  onCompassMove?: (x: number, y: number) => void
  onCompassDeactivate?: () => void
}

export class GestureManager {
  private el: HTMLElement
  private angleRad: number
  private callbacks: GestureCallbacks
  private isDown = false
  private isRotating = false
  private activeCol = -1
  private startX = 0
  private startY = 0
  private lastX = 0
  private lastY = 0
  private lastTime = 0
  private movedDistance = 0
  private scrollAccumulator = 0
  private suppressClick = false
  private longPressTimer: ReturnType<typeof setTimeout> | null = null

  constructor(el: HTMLElement, angleDeg: number, callbacks: GestureCallbacks) {
    this.el = el
    this.angleRad = -angleDeg * (Math.PI / 180)
    this.callbacks = callbacks

    this.onWheel = this.onWheel.bind(this)
    this.onPointerDown = this.onPointerDown.bind(this)
    this.onPointerMove = this.onPointerMove.bind(this)
    this.onPointerUp = this.onPointerUp.bind(this)
    this.onContextMenu = this.onContextMenu.bind(this)

    el.addEventListener('wheel', this.onWheel, { passive: false })
    el.addEventListener('pointerdown', this.onPointerDown)
    el.addEventListener('contextmenu', this.onContextMenu)
    window.addEventListener('pointermove', this.onPointerMove)
    window.addEventListener('pointerup', this.onPointerUp)
    window.addEventListener('pointercancel', this.onPointerUp)
  }

  public updateAngle(angleDeg: number) {
    this.angleRad = -angleDeg * (Math.PI / 180)
  }

  public shouldSuppressClick(): boolean {
    return this.suppressClick || this.isRotating
  }

  public destroy() {
    this.clearTimer()
    this.el.removeEventListener('wheel', this.onWheel)
    this.el.removeEventListener('pointerdown', this.onPointerDown)
    this.el.removeEventListener('contextmenu', this.onContextMenu)
    window.removeEventListener('pointermove', this.onPointerMove)
    window.removeEventListener('pointerup', this.onPointerUp)
    window.removeEventListener('pointercancel', this.onPointerUp)
  }

  private clearTimer() {
    if (this.longPressTimer !== null) {
      clearTimeout(this.longPressTimer)
      this.longPressTimer = null
    }
  }

  private onContextMenu(e: MouseEvent) {
    e.preventDefault()
  }

  private onWheel(e: WheelEvent) {
    e.preventDefault()
    const targetCol = this.callbacks.getHoveredCol()
    const delta = e.deltaY || e.deltaX
    this.callbacks.onColumnScroll(targetCol, delta)
    this.checkLoadMore(Math.abs(delta))
  }

  private onPointerDown(e: PointerEvent) {
    if (e.button !== 0 && e.button !== 2) return
    this.clearTimer()
    this.isDown = true
    this.isRotating = false
    const rect = this.el.getBoundingClientRect()
    const relX = e.clientX - rect.left
    const relY = e.clientY - rect.top
    this.activeCol = this.callbacks.getHoveredCol()
    if (this.activeCol < 0) {
      this.activeCol = this.callbacks.pickColAt?.(relX, relY) ?? -1
    }
    this.startX = e.clientX
    this.startY = e.clientY
    this.lastX = e.clientX
    this.lastY = e.clientY
    this.lastTime = performance.now()
    this.movedDistance = 0
    this.suppressClick = false

    // 鼠标右键：零延迟瞬间唤起空间 360° 罗盘
    if (e.button === 2) {
      this.isRotating = true
      this.suppressClick = true
      this.callbacks.onCompassActivate?.(relX, relY)
      return
    }

    // 鼠标左键：长按 220ms 唤起交互式罗盘指引
    this.longPressTimer = setTimeout(() => {
      if (this.isDown && this.movedDistance < 10) {
        this.isRotating = true
        this.suppressClick = true
        this.callbacks.onCompassActivate?.(relX, relY)
      }
    }, 220)
  }

  private onPointerMove(e: PointerEvent) {
    if (!this.isDown) return
    const moveRect = this.el.getBoundingClientRect()
    const relX = e.clientX - moveRect.left
    const relY = e.clientY - moveRect.top

    if (this.isRotating) {
      this.callbacks.onCompassMove?.(relX, relY)
      return
    }

    const dx = e.clientX - this.lastX
    const dy = e.clientY - this.lastY
    const now = performance.now()
    const dt = Math.max(now - this.lastTime, 10)

    this.movedDistance += Math.abs(dx) + Math.abs(dy)
    if (this.movedDistance > 8) {
      this.clearTimer()
      this.suppressClick = true
    }

    // 投影到倾角局部坐标系 (Local Y-axis)
    const sin = Math.sin(this.angleRad)
    const cos = Math.cos(this.angleRad)
    const localDeltaY = -dx * sin + dy * cos
    const instantVelocity = (localDeltaY / dt) * 16.666

    if (this.activeCol < 0 && this.callbacks.pickColAt) {
      this.activeCol = this.callbacks.pickColAt(relX, relY)
    }
    this.callbacks.onColumnDrag(this.activeCol, localDeltaY, instantVelocity)
    this.checkLoadMore(Math.abs(localDeltaY))

    this.lastX = e.clientX
    this.lastY = e.clientY
    this.lastTime = now
  }

  private onPointerUp() {
    this.clearTimer()
    if (!this.isDown) return
    this.isDown = false

    if (this.isRotating) {
      this.isRotating = false
      this.callbacks.onCompassDeactivate?.()
    }

    if (this.suppressClick) {
      setTimeout(() => {
        this.suppressClick = false
      }, 60)
    }
  }

  private checkLoadMore(delta: number) {
    this.scrollAccumulator += delta
    if (this.scrollAccumulator > 1200) {
      this.scrollAccumulator = 0
      this.callbacks.onLoadMoreTrigger()
    }
  }
}
