import { createSignal, onSettled, type Setter } from '../utils/solidCompat'

export interface SphereDragState {
  x: number
  y: number
  isDragging: boolean
  startX: number
  startY: number
  lastX: number
  lastY: number
  vX: number
  vY: number
}

export interface UseSphereMotionParams {
  rotator: () => HTMLDivElement | undefined
  getZoom: () => number
  getTransitioning: () => boolean | undefined
  getTransitionSpin: () => { x: number; y: number }
  getHovering: () => boolean
  setIsHovering: (v: boolean) => void
  getMouseIdle: () => boolean
  getKeys: () => { up: boolean; down: boolean; left: boolean; right: boolean }
  isPinching: () => boolean
}

/**
 * 球体旋转走可变姿态 + 每帧一次写 DOM。
 * 拖动采样只累加位移，禁止在 pointermove 里改信号，避免上百张卡片跟着重算。
 */
export function useSphereMotion(params: UseSphereMotionParams) {
  const pose: SphereDragState = {
    x: 0, y: 0, isDragging: false,
    startX: 0, startY: 0, lastX: 0, lastY: 0, vX: 0, vY: 0,
  }
  const [isDragging, setIsDragging] = createSignal(false)
  const [mousePos, setMousePos] = createSignal({ x: 0, y: 0 })

  let mouseNX = 0
  let mouseNY = 0
  let edgeBucket = 0
  let lastPointerX = 0
  let lastPointerY = 0
  let pendingDx = 0
  let pendingDy = 0
  let autoSpinX = 0.006

  const apply = () => {
    const el = params.rotator()
    if (!el) return
    el.style.transform = `scale(${params.getZoom()}) rotateX(${pose.y}deg) rotateY(${pose.x}deg)`
  }

  const syncDragging = (next: boolean) => {
    if (pose.isDragging === next) return
    pose.isDragging = next
    setIsDragging(next)
  }

  const setDrag: Setter<SphereDragState> = (updater) => {
    const prev = { ...pose }
    const next = typeof updater === 'function' ? updater(prev) : updater
    pose.x = next.x
    pose.y = next.y
    pose.vX = next.vX
    pose.vY = next.vY
    pose.startX = next.startX
    pose.startY = next.startY
    pose.lastX = next.lastX
    pose.lastY = next.lastY
    syncDragging(next.isDragging)
    apply()
  }

  const publishMouse = (mx: number, my: number) => {
    mouseNX = mx
    mouseNY = my
    let bucket = 0
    if (mx < -0.68) bucket |= 1
    if (mx > 0.68) bucket |= 2
    if (my < -0.68) bucket |= 4
    if (my > 0.68) bucket |= 8
    if (bucket === edgeBucket) return
    edgeBucket = bucket
    setMousePos({ x: mx, y: my })
    if (bucket !== 0 && params.getHovering()) params.setIsHovering(false)
  }

  const onPointerDown = (e: PointerEvent) => {
    if (params.isPinching()) return
    const el = e.currentTarget as HTMLElement
    el.setPointerCapture?.(e.pointerId)
    lastPointerX = e.clientX
    lastPointerY = e.clientY
    pendingDx = 0
    pendingDy = 0
    pose.startX = e.clientX
    pose.startY = e.clientY
    pose.lastX = pose.x
    pose.lastY = pose.y
    pose.vX = 0
    pose.vY = 0
    syncDragging(true)
  }

  const onPointerMove = (e: PointerEvent) => {
    if (typeof window === 'undefined' || params.isPinching()) return
    const hw = window.innerWidth / 2
    const hh = window.innerHeight / 2
    publishMouse((e.clientX - hw) / hw, (e.clientY - hh) / hh)
    if (!pose.isDragging) return
    pendingDx += e.clientX - lastPointerX
    pendingDy += e.clientY - lastPointerY
    lastPointerX = e.clientX
    lastPointerY = e.clientY
  }

  const endDrag = (e: PointerEvent) => {
    const el = e.currentTarget as HTMLElement
    if (el.hasPointerCapture?.(e.pointerId)) el.releasePointerCapture(e.pointerId)
    pendingDx = 0
    pendingDy = 0
    syncDragging(false)
  }

  const onPointerLeave = () => {
    if (pose.isDragging) return
    publishMouse(0, 0)
    params.setIsHovering(false)
  }

  const loop = () => {
    if (pose.isDragging) {
      if (pendingDx !== 0 || pendingDy !== 0) {
        const targetVx = -pendingDx * 0.22
        const targetVy = pendingDy * 0.12
        pendingDx = 0
        pendingDy = 0
        pose.vX = pose.vX * 0.35 + targetVx * 0.65
        pose.vY = pose.vY * 0.35 + targetVy * 0.65
        pose.x += targetVx
        pose.y += targetVy
        if (Math.abs(pose.vX) > 0.08) autoSpinX = Math.sign(pose.vX) * 0.006
      }
    } else {
      const mx = mouseNX
      const my = mouseNY
      const isAtEdgeX = Math.abs(mx) > 0.68
      const isAtEdgeY = Math.abs(my) > 0.68
      const isAtEdge = isAtEdgeX || isAtEdgeY
      const damping = params.getHovering() && !isAtEdge ? 0.86 : 0.974
      let nvX = pose.vX * damping
      let nvY = pose.vY * damping
      if (Math.abs(nvX) > 0.05) autoSpinX = Math.sign(nvX) * 0.006

      const k = params.getKeys()
      if (k.left) nvX += 0.8
      if (k.right) nvX -= 0.8
      if (k.up) nvY += 0.8
      if (k.down) nvY -= 0.8

      if (params.getTransitioning()) {
        const spin = params.getTransitionSpin()
        nvX += spin.x
        nvY += spin.y
      } else if (isAtEdge) {
        if (isAtEdgeX) {
          const factor = (Math.abs(mx) - 0.68) / 0.32
          nvX -= Math.sign(mx) * (0.08 + factor * 0.24)
          nvX = Math.max(-7.5, Math.min(7.5, nvX))
        }
        if (isAtEdgeY) {
          const factor = (Math.abs(my) - 0.68) / 0.32
          nvY -= Math.sign(my) * (0.04 + factor * 0.14)
          nvY = Math.max(-3.6, Math.min(3.6, nvY))
        }
      } else if (!params.getHovering() || params.getMouseIdle()) {
        if (!k.left && !k.right && Math.abs(nvX) < 0.12) nvX += autoSpinX
      }

      pose.vX = nvX
      pose.vY = nvY
      pose.x += nvX
      pose.y += nvY
    }
    apply()
    rafId = requestAnimationFrame(loop)
  }

  let rafId = 0
  onSettled(() => {
    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  })

  return {
    isDragging,
    mousePos,
    setDrag,
    loop,
    onPointerDown,
    onPointerMove,
    onPointerUp: endDrag,
    onPointerCancel: endDrag,
    onPointerLeave,
  }
}
