/**
 * 底部弹层物理阻尼、速度采样与滚动链探测引擎（纯函数服务）
 *
 * 对齐抖音 / 网易云音乐底部弹窗手感：
 * 1. 滑动窗口速度采样，过滤抬手瞬间的微小停顿抖动；
 * 2. 前段高跟手 + 后段渐进双曲阻尼，贴底锚定不露缝；
 * 3. 从事件命中节点向上遍历至弹层根容器，精准识别所有垂直滚动祖先；
 * 4. 二阶阻尼弹簧物理步进与惯性甩出时长计算。
 */

export interface SheetDampingOptions {
  /** 弹层当前高度（px） */
  sheetHeight: number
  /** 是否允许下拉关闭，false 时全程走强橡皮筋阻尼 */
  dismissible?: boolean
  /** 向上推拽最大拉伸（px），贴底弹层默认 0 防止底部穿帮 */
  maxUpStretch?: number
}

export interface SwipeReleaseOptions {
  /** 触发关闭的最小高度比例（默认 0.28） */
  closeThresholdRatio?: number
  /** 触发关闭的距离封顶（默认 136px） */
  maxCloseDistance?: number
  /** 快速下甩速度阈值（px/ms，默认 0.36） */
  flingVelocityThreshold?: number
  /** 快速下甩的最小位移兜底（px，默认 18px） */
  minFlingOffset?: number
  /** 是否允许关闭 */
  dismissible?: boolean
}

export interface SwipeReleaseDecision {
  shouldClose: boolean
  flingDurationMs: number
}

export interface VelocitySample {
  y: number
  time: number
}

export interface VelocityTracker {
  push: (y: number, time?: number) => void
  getVelocity: (now?: number) => number
  reset: () => void
}

export interface SpringState {
  position: number
  velocity: number
}

export interface SpringConfig {
  stiffness?: number
  damping?: number
  mass?: number
}

const DEFAULT_SPRING: Required<SpringConfig> = {
  stiffness: 380,
  damping: 30,
  mass: 1,
}

export function clampNumber(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

/** 经典双曲橡皮筋阻力公式 */
export function rubberBand(distance: number, dimension: number, coefficient = 0.55): number {
  if (distance <= 0 || dimension <= 0) return 0
  return (distance * coefficient * dimension) / (dimension + coefficient * distance)
}

/** 应用底部弹层非线性阻尼映射 */
export function applySheetDamping(rawDeltaY: number, options: SheetDampingOptions): number {
  const sheetHeight = Math.max(200, options.sheetHeight || 480)
  const dismissible = options.dismissible !== false
  const maxUpStretch = options.maxUpStretch ?? 0

  if (rawDeltaY < 0) {
    if (maxUpStretch <= 0) return 0
    return -rubberBand(-rawDeltaY, maxUpStretch, 0.45)
  }

  if (!dismissible) {
    return rubberBand(rawDeltaY, Math.max(220, sheetHeight * 0.5), 0.35)
  }

  // 前段 0.96 高跟手，超过 38% 高度后叠加渐进阻尼，避免轻飘失重
  const linearFollow = 0.96
  const dampingStart = Math.max(100, sheetHeight * 0.38)
  if (rawDeltaY <= dampingStart) {
    return rawDeltaY * linearFollow
  }
  const extra = rawDeltaY - dampingStart
  return dampingStart * linearFollow + rubberBand(extra, Math.max(240, sheetHeight * 0.65), 0.72)
}

/** 创建滑动窗口速度采样器（返回 px/ms，向下为正） */
export function createVelocityTracker(windowMs = 90): VelocityTracker {
  let samples: VelocitySample[] = []

  const prune = (now: number) => {
    const cutoff = now - windowMs
    while (samples.length > 2 && samples[0].time < cutoff) {
      samples.shift()
    }
  }

  return {
    push(y: number, time = typeof performance !== 'undefined' ? performance.now() : Date.now()) {
      samples.push({ y, time })
      prune(time)
    },
    getVelocity(now = typeof performance !== 'undefined' ? performance.now() : Date.now()) {
      prune(now)
      if (samples.length < 2) return 0
      const newest = samples[samples.length - 1]
      // 若抬手前停顿超过 110ms，视为静止释放，不再触发甩出惯性
      if (now - newest.time > 110) return 0
      const oldest = samples[0]
      const dt = newest.time - oldest.time
      if (dt < 4) return 0
      return clampNumber((newest.y - oldest.y) / dt, -4.5, 4.5)
    },
    reset() {
      samples = []
    },
  }
}

/**
 * 从命中元素向上遍历至弹层根节点，寻找当前仍可向下滚动的阻塞容器。
 * 返回 null 表示整条祖先链均已到顶（或无可滚动容器），可由弹层接管下拉。
 */
export function findBlockingScrollableAncestor(
  target: EventTarget | null,
  root: HTMLElement | null,
  direction: 'down' | 'up' = 'down',
): HTMLElement | null {
  if (typeof HTMLElement === 'undefined' || !(target instanceof HTMLElement)) {
    return null
  }
  let current: HTMLElement | null = target
  while (current) {
    if (current.scrollHeight > current.clientHeight + 1) {
      const style = typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
        ? window.getComputedStyle(current)
        : null
      const overflowY = style?.overflowY || ''
      const isScrollableStyle = overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay'
      if (isScrollableStyle) {
        if (direction === 'down' && current.scrollTop > 0.5) {
          return current
        }
        if (direction === 'up' && current.scrollTop + current.clientHeight < current.scrollHeight - 0.5) {
          return current
        }
      }
    }
    if (current === root) break
    current = current.parentElement
  }
  return null
}

/** 评估释放瞬间是否触发惯性关闭，并计算滑出时长 */
export function evaluateSwipeRelease(
  offset: number,
  velocityY: number,
  sheetHeight: number,
  options: SwipeReleaseOptions = {},
): SwipeReleaseDecision {
  const dismissible = options.dismissible !== false
  const height = Math.max(200, sheetHeight || 480)
  const ratio = options.closeThresholdRatio ?? 0.28
  const maxDist = options.maxCloseDistance ?? 136
  const flingVel = options.flingVelocityThreshold ?? 0.36
  const minFlingOffset = options.minFlingOffset ?? 18

  const closeThreshold = Math.min(maxDist, Math.max(72, height * ratio))
  const shouldClose = dismissible && (offset >= closeThreshold || (velocityY >= flingVel && offset >= minFlingOffset))

  if (!shouldClose) {
    return { shouldClose: false, flingDurationMs: 0 }
  }

  const remaining = Math.max(120, height - offset)
  const effectiveSpeed = Math.max(1.35, Math.abs(velocityY) * 1.15)
  const flingDurationMs = Math.round(clampNumber(remaining / effectiveSpeed, 140, 235))
  return { shouldClose: true, flingDurationMs }
}

/** 计算背景遮罩联动透明度 */
export function computeSheetMaskOpacity(
  offset: number,
  sheetHeight: number,
  isClosing: boolean,
): number {
  if (isClosing) return 0
  if (offset <= 0) return 1
  const denominator = Math.max(280, (sheetHeight || 480) * 0.85)
  return clampNumber(1 - offset / denominator, 0.12, 1)
}

/** 二阶阻尼弹簧物理单步积分（dt 单位为秒） */
export function stepSpring(
  state: SpringState,
  target: number,
  dtSeconds: number,
  config: SpringConfig = {},
): { next: SpringState; settled: boolean } {
  const stiffness = config.stiffness ?? DEFAULT_SPRING.stiffness
  const damping = config.damping ?? DEFAULT_SPRING.damping
  const mass = config.mass ?? DEFAULT_SPRING.mass
  const dt = clampNumber(dtSeconds, 0.001, 0.032)

  const displacement = state.position - target
  const springForce = -stiffness * displacement
  const dampingForce = -damping * state.velocity
  const acceleration = (springForce + dampingForce) / mass

  const nextVelocity = state.velocity + acceleration * dt
  const nextPosition = state.position + nextVelocity * dt

  const settled = Math.abs(nextPosition - target) < 0.35 && Math.abs(nextVelocity) < 8
  if (settled) {
    return {
      next: { position: target, velocity: 0 },
      settled: true,
    }
  }
  return {
    next: { position: nextPosition, velocity: nextVelocity },
    settled: false,
  }
}

/** 从 Pointer / Touch 事件中统一提取屏幕坐标 */
export function extractPointerPoint(e: any): { x: number; y: number } | null {
  if (e?.touches && e.touches[0]) return { x: e.touches[0].clientX, y: e.touches[0].clientY }
  if (e?.changedTouches && e.changedTouches[0]) return { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
  if (typeof e?.clientX === 'number' && typeof e?.clientY === 'number') return { x: e.clientX, y: e.clientY }
  return null
}

/** 启动 rAF 二阶弹簧回弹循环，返回取消函数 */
export function startSpringLoop(
  initialPos: number,
  initialVelPxPerMs: number,
  onFrame: (pos: number, velPxPerSec: number) => void,
  onSettledCallback: () => void,
  config?: SpringConfig,
): () => void {
  if (typeof requestAnimationFrame !== 'function' || (Math.abs(initialPos) < 0.5 && Math.abs(initialVelPxPerMs) < 0.02)) {
    onFrame(0, 0)
    onSettledCallback()
    return () => {}
  }

  let rafId: number | null = null
  let state: SpringState = { position: initialPos, velocity: initialVelPxPerMs * 1000 }
  let lastTime = typeof performance !== 'undefined' ? performance.now() : Date.now()

  const tick = (now: number) => {
    const dt = (now - lastTime) / 1000
    lastTime = now
    const { next, settled } = stepSpring(state, 0, dt, config)
    state = next
    onFrame(next.position, next.velocity)
    if (settled) {
      rafId = null
      onSettledCallback()
      return
    }
    rafId = requestAnimationFrame(tick)
  }

  rafId = requestAnimationFrame(tick)
  return () => {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
  }
}
