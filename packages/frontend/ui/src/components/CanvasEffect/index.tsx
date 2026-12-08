import { onSettled } from 'solid-js';
import { handleParticleSystem, Particle } from './particle';
import { drawWaves } from './wave';
import { drawAtmosphere } from './atmosphere';
import { drawOptics, LinePoint } from './optics';

export function getRgbStr(color: string): string {
  if (color.startsWith('rgb')) {
    const matches = color.match(/\d+/g)
    if (matches && matches.length >= 3) {
      return `${matches[0]},${matches[1]},${matches[2]}`
    }
  }
  let hex = color.replace('#', '').trim()
  if (hex.length === 3) {
    hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
  }
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  if (!isNaN(r) && !isNaN(g) && !isNaN(b)) {
    return `${r},${g},${b}`
  }
  return '7,193,96'
}

export interface CanvasEffectProps {
  type: 'lightning' | 'charging' | 'explosion' | 'torrent' | 'current' | 'spotlight' | 'crack' | 'water' | 'snow' | 'ice' | 'tornado' | 'sand' | 'cloud' | 'tsunami' | 'spark'
  color?: string
  active?: boolean
  class?: string
}

export function CanvasEffect(props: CanvasEffectProps) {
  let canvasRef!: HTMLCanvasElement
  let animationFrameId = 0
  let resizeObserver: ResizeObserver | null = null
  let disposed = false

  const setupCanvas = (canvas: HTMLCanvasElement) => {
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0, height = 0
    const syncSize = () => {
      const cw = canvas.clientWidth || canvas.parentElement?.clientWidth || 0
      const ch = canvas.clientHeight || canvas.parentElement?.clientHeight || 0
      if (cw > 0 && ch > 0 && (cw !== width || ch !== height)) {
        const wasZero = width === 0 || height === 0
        width = cw
        height = ch
        canvas.width = cw
        canvas.height = ch
        if (wasZero) {
          particles = []
          lines = []
        }
      }
    }

    const color = () => props.color || '#07c160'
    let particles: Particle[] = []
    let lines: LinePoint[] = []
    let frameCount = 0

    // ── 裂痕/静态电网初始化 ──
    const initCrack = () => {
      lines = []
      if (width <= 0 || height <= 0) return
      const numCracks = 3
      for (let i = 0; i < numCracks; i++) {
        const points = []
        let curX = Math.random() * width
        let curY = Math.random() < 0.5 ? 0 : height
        points.push({ x: curX, y: curY })
        for (let j = 0; j < 6; j++) {
          curX += (Math.random() - 0.5) * 20
          curY += (curY < height / 2 ? 1 : -1) * (height / 8 + Math.random() * 10)
          points.push({ x: curX, y: curY })
        }
        lines.push({ points, life: 100, maxLife: 100 })
      }
    }

    syncSize()
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(syncSize)
      resizeObserver.observe(canvas)
    }

    // ── 动效渲染循环 ──
    let step = 0
    let lastType = props.type
    let wasActive = false
    const tick = () => {
      if (disposed) return
      if (!canvas.isConnected) {
        animationFrameId = requestAnimationFrame(tick)
        return
      }

      // 每帧兜底同步真实尺寸，彻底杜绝动态挂载/禁区微任务下 0×0 画布死锁
      syncSize()
      if (width <= 0 || height <= 0) {
        animationFrameId = requestAnimationFrame(tick)
        return
      }

      if (props.type !== lastType) {
        particles = []
        lines = []
        frameCount = 0
        lastType = props.type
        ctx.clearRect(0, 0, width, height)
      }
      ctx.clearRect(0, 0, width, height)
      const isActive = Boolean(props.active)
      const justActivated = isActive && !wasActive
      wasActive = isActive

      frameCount++
      step += isActive ? 2.4 : 1

      const t = props.type
      const rawColor = color()
      const colorRgb = getRgbStr(rawColor)
      // 若外部 cyberConfig.glow 传入了半透明 rgba(..., 0.5)，提纯为 100% 不透明 rgb(...) 作为画笔主色，防止与 globalAlpha 叠加后变暗
      const colorStr = rawColor.startsWith('rgba') ? `rgb(${colorRgb})` : rawColor

      if (['charging', 'explosion', 'snow', 'sand', 'spark', 'torrent'].includes(t)) {
        handleParticleSystem(t, { ctx, width, height, color: colorStr, frameCount, particles, active: isActive, justActivated })
      } else if (['current', 'water', 'tsunami'].includes(t)) {
        drawWaves(t, step, { ctx, width, height, color: colorStr, colorRgb, active: isActive })
      } else if (['tornado', 'cloud'].includes(t)) {
        drawAtmosphere(t, step, { ctx, width, height, color: colorStr, colorRgb, active: isActive })
      } else if (['spotlight', 'crack', 'ice', 'lightning'].includes(t)) {
        if (t === 'crack' && (lines.length === 0 || justActivated)) initCrack()
        drawOptics(t, { ctx, width, height, color: colorStr, colorRgb, frameCount, lines, active: isActive, justActivated })
      }

      animationFrameId = requestAnimationFrame(tick)
    }
    animationFrameId = requestAnimationFrame(tick)
  }

  onSettled(() => {
    if (canvasRef) {
      setupCanvas(canvasRef)
    }
    return () => {
      disposed = true
      resizeObserver?.disconnect()
      if (animationFrameId) cancelAnimationFrame(animationFrameId)
    }
  })

  return (
    <canvas
      ref={canvasRef}
      class={`absolute inset-0 w-full h-full pointer-events-none rounded-[inherit] z-0 ${props.class || ''}`}
    />
  )
}
