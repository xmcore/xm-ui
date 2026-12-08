/**
 * @file QuantumCockpitEngine.ts
 * @description 星舰全息驾驶舱视界底层渲染引擎 (Canvas 2D 六边形晶格/时空引力弯曲/好莱坞变形宽银幕光束)
 * 严格遵从单文件 ≤ 300 行死锁红线与 60FPS 零外部重型依赖标准
 */

import { type CockpitVariant, type CockpitTheme, type QuantumCockpitOptions, type Stardust, createCockpitStardust, drawCockpitAtmosphere } from './quantumCockpitHelpers'
export type { CockpitVariant, CockpitTheme, QuantumCockpitOptions }

export class QuantumCockpitEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private options: Required<QuantumCockpitOptions>
  private animId = 0
  private lastTime = 0
  private destroyed = false
  private center = { x: 0, y: 0 }
  private mouse = { x: 0, y: 0, targetX: 0, targetY: 0, active: false }
  private stardust: Stardust[] = []
  private rippleTime = 0

  constructor(canvas: HTMLCanvasElement, options?: QuantumCockpitOptions) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Failed to get 2d context for QuantumCockpit')
    this.ctx = ctx

    this.options = {
      variant: options?.variant ?? 'hex',
      theme: options?.theme ?? 'blue',
      isProcessing: options?.isProcessing ?? false,
      interactive: options?.interactive ?? true,
    }

    this.initCanvas()
    this.initStardust()
    this.bindEvents()
    this.startLoop()
  }

  public setOptions(opts: Partial<QuantumCockpitOptions>) {
    Object.assign(this.options, opts)
  }

  public handleResize() {
    this.initCanvas()
    this.initStardust()
  }

  private initCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = this.canvas.getBoundingClientRect()
    const width = Math.max(rect.width || 800, 300)
    const height = Math.max(rect.height || 600, 300)

    this.canvas.width = width * dpr
    this.canvas.height = height * dpr
    this.ctx.resetTransform()
    this.ctx.scale(dpr, dpr)
    this.center = { x: width / 2, y: height / 2 }
  }

  private initStardust() {
    const rect = this.canvas.getBoundingClientRect()
    this.stardust = createCockpitStardust(rect.width || 800, rect.height || 600)
  }

  private bindEvents() {
    if (!this.options.interactive) return
    const onMouseMove = (e: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect()
      this.mouse.targetX = e.clientX - rect.left - this.center.x
      this.mouse.targetY = e.clientY - rect.top - this.center.y
      this.mouse.active = true
    }
    const onMouseLeave = () => {
      this.mouse.active = false
      this.mouse.targetX = 0
      this.mouse.targetY = 0
    }
    this.canvas.addEventListener('mousemove', onMouseMove)
    this.canvas.addEventListener('mouseleave', onMouseLeave)
  }

  private getColor(alpha: number = 1): string {
    return this.options.theme === 'blue'
      ? `rgba(37, 99, 235, ${alpha})`
      : `rgba(5, 150, 105, ${alpha})`
  }

  private getAccent(alpha: number = 1): string {
    return this.options.theme === 'blue'
      ? `rgba(56, 189, 248, ${alpha})`
      : `rgba(16, 185, 129, ${alpha})`
  }

  private renderDeepAtmosphere(w: number, h: number) {
    drawCockpitAtmosphere(this.ctx, w, h, this.center.x + this.mouse.x * 0.04, this.center.y + this.mouse.y * 0.04, this.options.theme)
  }

  private renderHexLattice(w: number, h: number, now: number) {
    const hexRadius = Math.min(w, h) < 340 ? 28 : 40
    const hDist = hexRadius * 1.5
    const vDist = hexRadius * Math.sqrt(3)
    const cols = Math.ceil(w / hDist) + 3
    const rows = Math.ceil(h / vDist) + 3
    const innerHole = Math.min(w, h) * 0.14

    const offsetX = (this.center.x % hDist) + this.mouse.x * 0.03
    const offsetY = (this.center.y % vDist) + this.mouse.y * 0.03
    const cursorAbsX = this.center.x + this.mouse.x
    const cursorAbsY = this.center.y + this.mouse.y

    this.ctx.save()
    this.ctx.lineWidth = 1

    for (let c = -2; c < cols; c++) {
      for (let r = -2; r < rows; r++) {
        const x = c * hDist + offsetX
        const y = r * vDist + ((c % 2) * (vDist / 2)) + offsetY

        const distFromCenter = Math.hypot(x - this.center.x, y - this.center.y)
        // 按容器比例避开中心区域，确保矮卡片也能清晰展现蜂巢晶格
        if (distFromCenter < innerHole) continue
        if (distFromCenter > Math.max(w, h) * 0.78) continue

        const distFromCursor = Math.hypot(x - cursorAbsX, y - cursorAbsY)
        const mouseHover = Math.max(0, 1 - distFromCursor / 220)
        const wave = Math.sin(now * 0.0015 - distFromCenter * 0.012) * 0.5 + 0.5
        const activeAlpha = this.options.isProcessing ? 0.42 : 0.24
        const alpha = Math.min(0.85, (activeAlpha * wave) + (mouseHover * 0.45))

        this.ctx.beginPath()
        for (let i = 0; i < 6; i++) {
          const angle = (Math.PI / 3) * i
          const hx = x + hexRadius * Math.cos(angle)
          const hy = y + hexRadius * Math.sin(angle)
          if (i === 0) this.ctx.moveTo(hx, hy)
          else this.ctx.lineTo(hx, hy)
        }
        this.ctx.closePath()
        this.ctx.strokeStyle = this.getColor(alpha * 0.7)
        this.ctx.stroke()

        // 顶点微纳锚点
        if (alpha > 0.24) {
          this.ctx.fillStyle = this.getColor(alpha * 0.9)
          this.ctx.beginPath()
          this.ctx.arc(x, y, 1.5, 0, Math.PI * 2)
          this.ctx.fill()
        }
      }
    }
    this.ctx.restore()
  }

  private renderGravitationalWarp(w: number, h: number, now: number) {
    const cx = this.center.x + this.mouse.x * 0.03
    const cy = this.center.y + this.mouse.y * 0.03
    const maxR = Math.max(w, h) * 0.65
    const rings = 14
    const radials = 24
    const warpStrength = this.options.isProcessing ? 1.8 : 1.0

    this.ctx.save()
    this.ctx.lineWidth = 1

    // 1. 同心弯曲引力环
    for (let i = 1; i <= rings; i++) {
      const t = i / rings
      const baseR = Math.pow(t, 1.4) * maxR + 50
      if (baseR < 155) continue

      const wave = Math.sin(now * 0.002 - i * 0.4) * 0.5 + 0.5
      const alpha = (0.06 + wave * 0.12) * warpStrength
      this.ctx.beginPath()
      this.ctx.arc(cx, cy, baseR, 0, Math.PI * 2)
      this.ctx.strokeStyle = this.getColor(alpha)
      if (i % 3 === 0) {
        this.ctx.setLineDash([4, 6])
      } else {
        this.ctx.setLineDash([])
      }
      this.ctx.stroke()
    }
    this.ctx.setLineDash([])

    // 2. 径向向心折叠时空弦 (呈现引力透镜弯曲)
    for (let r = 0; r < radials; r++) {
      const angle = (Math.PI * 2 * r) / radials + (now * 0.0002)
      this.ctx.beginPath()
      for (let d = 160; d < maxR; d += 25) {
        const spiralOffset = Math.sin(d * 0.015 - now * 0.003) * (18 * warpStrength)
        const px = cx + Math.cos(angle + spiralOffset / d) * d
        const py = cy + Math.sin(angle + spiralOffset / d) * d
        if (d === 160) this.ctx.moveTo(px, py)
        else this.ctx.lineTo(px, py)
      }
      this.ctx.strokeStyle = this.getAccent(0.08 * warpStrength)
      this.ctx.stroke()
    }
    this.ctx.restore()
  }

  private renderAnamorphicLaserStreak(w: number, h: number, now: number) {
    const cy = this.center.y + this.mouse.y * 0.02
    const intensity = this.options.isProcessing ? 1.6 : 1.0
    const pulse = Math.sin(now * 0.002) * 0.2 + 0.8

    this.ctx.save()
    // 宽银幕变形镜头光束 (水平方向强聚焦，垂直方向微光晕)
    const streakGrad = this.ctx.createLinearGradient(0, cy, w, cy)
    streakGrad.addColorStop(0, 'rgba(255, 255, 255, 0)')
    streakGrad.addColorStop(0.2, this.getAccent(0.18 * intensity * pulse))
    streakGrad.addColorStop(0.5, this.getColor(0.55 * intensity * pulse))
    streakGrad.addColorStop(0.8, this.getAccent(0.18 * intensity * pulse))
    streakGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')

    this.ctx.fillStyle = streakGrad
    this.ctx.fillRect(0, cy - 1.2, w, 2.4)

    // 焦点微核横向辉光
    const glowGrad = this.ctx.createRadialGradient(this.center.x, cy, 10, this.center.x, cy, w * 0.38)
    glowGrad.addColorStop(0, this.getColor(0.2 * intensity))
    glowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
    this.ctx.fillStyle = glowGrad
    this.ctx.fillRect(0, cy - 24, w, 48)
    this.ctx.restore()
  }

  private renderStardust(w: number, h: number, now: number) {
    for (const s of this.stardust) {
      s.y += s.driftSpeed
      if (s.y < 0) s.y = h
      if (s.y > h) s.y = 0

      const pulse = Math.sin(now * s.pulseSpeed) * 0.3 + 0.7
      const alpha = s.alpha * pulse

      this.ctx.fillStyle = this.getColor(alpha)
      this.ctx.beginPath()
      this.ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
      this.ctx.fill()
    }
  }

  private startLoop() {
    const loop = (now: number) => {
      if (this.destroyed) return
      this.lastTime = now

      // 平滑缓动跟随鼠标
      this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.05
      this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.05

      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = this.canvas.width / dpr
      const h = this.canvas.height / dpr

      this.ctx.clearRect(0, 0, w, h)
      this.renderDeepAtmosphere(w, h)

      if (this.options.variant === 'hex') {
        this.renderHexLattice(w, h, now)
      } else {
        this.renderGravitationalWarp(w, h, now)
      }

      this.renderAnamorphicLaserStreak(w, h, now)
      this.renderStardust(w, h, now)

      this.animId = requestAnimationFrame(loop)
    }
    this.animId = requestAnimationFrame(loop)
  }

  public destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.animId)
  }
}
