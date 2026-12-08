/**
 * @file QuantumStreamEngine.ts
 * @description 量子引力粒子加速场与曲率光弧底层渲染引擎 (原生 Canvas 2D 高能粒子力学)
 * 严格遵循单文件 ≤ 300 行红线与大厂 60FPS 零外部重型依赖标准
 */

export type QuantumStreamMode = 'idle' | 'warp' | 'supernova'

export interface QuantumStreamOptions {
  particleCount?: number
  primaryColor?: string
  accentColor?: string
  secondaryColor?: string
  mode?: QuantumStreamMode
  progress?: number // 0 ~ 100
  interactive?: boolean
}

interface Particle {
  angle: number
  radius: number
  speed: number
  size: number
  alpha: number
  color: string
  z: number
  orbitTilt: number
}

interface Filament {
  radius: number
  startAngle: number
  arcLength: number
  speed: number
  width: number
  alpha: number
  color: string
}

export class QuantumStreamEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private options: Required<QuantumStreamOptions>
  private particles: Particle[] = []
  private filaments: Filament[] = []
  private animId: number = 0
  private mouse = { x: 0, y: 0, targetX: 0, targetY: 0, active: false }
  private center = { x: 0, y: 0 }
  private superNovaRadius: number = 0
  private superNovaAlpha: number = 0
  private destroyed = false

  constructor(canvas: HTMLCanvasElement, options: QuantumStreamOptions = {}) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Failed to get 2d context for QuantumStream')
    this.ctx = ctx

    this.options = {
      particleCount: options.particleCount ?? 260,
      primaryColor: options.primaryColor ?? '#2563eb', // 星码蓝
      accentColor: options.accentColor ?? '#38bdf8', // 极光天青
      secondaryColor: options.secondaryColor ?? '#818cf8', // 量子紫
      mode: options.mode ?? 'idle',
      progress: options.progress ?? 0,
      interactive: options.interactive ?? true,
    }

    this.initEntities()
    this.handleResize()
    this.bindEvents()
    this.loop()
  }

  public setOptions(opts: Partial<QuantumStreamOptions>) {
    const prevMode = this.options.mode
    this.options = { ...this.options, ...opts }
    if (opts.mode === 'supernova' && prevMode !== 'supernova') {
      this.superNovaRadius = 10
      this.superNovaAlpha = 1.0
    }
  }

  private initEntities() {
    this.particles = []
    const colors = [this.options.primaryColor, this.options.accentColor, this.options.secondaryColor, '#ffffff']
    for (let i = 0; i < this.options.particleCount; i++) {
      this.particles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 120 + Math.random() * 220,
        speed: (0.005 + Math.random() * 0.015) * (Math.random() > 0.3 ? 1 : -0.7),
        size: 1 + Math.random() * 2.2,
        alpha: 0.3 + Math.random() * 0.6,
        color: colors[Math.floor(Math.random() * colors.length)],
        z: Math.random() * 2 - 1,
        orbitTilt: 0.35 + Math.random() * 0.15,
      })
    }

    this.filaments = []
    for (let i = 0; i < 9; i++) {
      this.filaments.push({
        radius: 140 + i * 22,
        startAngle: Math.random() * Math.PI * 2,
        arcLength: 0.6 + Math.random() * 1.8,
        speed: (0.008 + Math.random() * 0.012) * (i % 2 === 0 ? 1 : -0.8),
        width: 1.2 + Math.random() * 1.8,
        alpha: 0.2 + Math.random() * 0.45,
        color: colors[i % colors.length],
      })
    }
  }

  public handleResize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = this.canvas.getBoundingClientRect()
    const width = Math.max(rect.width, 300)
    const height = Math.max(rect.height, 300)

    this.canvas.width = width * dpr
    this.canvas.height = height * dpr
    this.ctx.resetTransform()
    this.ctx.scale(dpr, dpr)

    this.center = { x: width / 2, y: height / 2 }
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

  private renderBackgroundGradients(w: number, h: number) {
    const cx = this.center.x + this.mouse.x * 0.15
    const cy = this.center.y + this.mouse.y * 0.15

    // 中心量子核心微光
    const coreGrad = this.ctx.createRadialGradient(cx, cy, 20, cx, cy, 280)
    const isWarp = this.options.mode === 'warp'
    const coreAlpha = isWarp ? 0.28 : 0.12

    coreGrad.addColorStop(0, `rgba(56, 189, 248, ${coreAlpha * 1.5})`)
    coreGrad.addColorStop(0.35, `rgba(37, 99, 235, ${coreAlpha})`)
    coreGrad.addColorStop(0.7, `rgba(129, 140, 248, ${coreAlpha * 0.4})`)
    coreGrad.addColorStop(1, 'rgba(15, 23, 42, 0)')

    this.ctx.fillStyle = coreGrad
    this.ctx.fillRect(0, 0, w, h)
  }

  private renderFilaments() {
    const speedMul = this.options.mode === 'warp' ? 3.5 : 1.0
    for (const f of this.filaments) {
      f.startAngle += f.speed * speedMul
      const tilt = 0.66

      this.ctx.save()
      this.ctx.translate(this.center.x + this.mouse.x * 0.08, this.center.y + this.mouse.y * 0.08)
      this.ctx.scale(1, tilt)

      this.ctx.beginPath()
      this.ctx.arc(0, 0, f.radius, f.startAngle, f.startAngle + f.arcLength)
      this.ctx.strokeStyle = f.color
      this.ctx.globalAlpha = f.alpha * (this.options.mode === 'warp' ? 1.5 : 1.0)
      this.ctx.lineWidth = f.width
      this.ctx.lineCap = 'round'
      this.ctx.shadowBlur = this.options.mode === 'warp' ? 14 : 6
      this.ctx.shadowColor = f.color
      this.ctx.stroke()
      this.ctx.restore()
    }
  }

  private renderParticles() {
    const speedMul = this.options.mode === 'warp' ? 4.0 : 1.0
    const cx = this.center.x + this.mouse.x * 0.12
    const cy = this.center.y + this.mouse.y * 0.12

    for (const p of this.particles) {
      p.angle += p.speed * speedMul

      // 3D 环形投影
      const r = this.options.mode === 'warp' ? p.radius * (0.85 + Math.sin(p.angle * 3) * 0.15) : p.radius
      const px = cx + Math.cos(p.angle) * r
      const py = cy + Math.sin(p.angle) * r * p.orbitTilt

      // 深度比例
      const depthScale = 0.7 + (Math.sin(p.angle) + 1) * 0.3
      const currentSize = p.size * depthScale

      this.ctx.beginPath()
      this.ctx.arc(px, py, currentSize, 0, Math.PI * 2)
      this.ctx.fillStyle = p.color
      this.ctx.globalAlpha = p.alpha * depthScale
      this.ctx.shadowBlur = this.options.mode === 'warp' ? 12 : 4
      this.ctx.shadowColor = p.color
      this.ctx.fill()
    }
  }

  private renderProgressOrb() {
    if (this.options.progress <= 0) return

    const cx = this.center.x
    const cy = this.center.y
    const rect = this.canvas.getBoundingClientRect()
    const radius = Math.min(rect.width || 800, rect.height || 600) * 0.38
    const startAngle = -Math.PI / 2
    const endAngle = startAngle + (Math.PI * 2 * (this.options.progress / 100))

    this.ctx.save()
    // 进度背景轨道
    this.ctx.beginPath()
    this.ctx.arc(cx, cy, radius, 0, Math.PI * 2)
    this.ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)'
    this.ctx.lineWidth = 3
    this.ctx.stroke()

    // 动态高光进度弧线
    this.ctx.beginPath()
    this.ctx.arc(cx, cy, radius, startAngle, endAngle)
    this.ctx.strokeStyle = this.options.accentColor
    this.ctx.lineWidth = 4
    this.ctx.lineCap = 'round'
    this.ctx.shadowBlur = 14
    this.ctx.shadowColor = this.options.accentColor
    this.ctx.stroke()
    this.ctx.restore()
  }

  private renderSupernova() {
    if (this.superNovaAlpha <= 0) return

    this.superNovaRadius += 14
    this.superNovaAlpha -= 0.02

    this.ctx.save()
    this.ctx.beginPath()
    this.ctx.arc(this.center.x, this.center.y, this.superNovaRadius, 0, Math.PI * 2)
    this.ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, this.superNovaAlpha)})`
    this.ctx.lineWidth = 6
    this.ctx.shadowBlur = 24
    this.ctx.shadowColor = '#38bdf8'
    this.ctx.stroke()
    this.ctx.restore()
  }

  private loop = () => {
    if (this.destroyed) return

    // 平滑缓动跟随鼠标
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.06
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.06

    const w = this.canvas.width / (Math.min(window.devicePixelRatio || 1, 2))
    const h = this.canvas.height / (Math.min(window.devicePixelRatio || 1, 2))

    this.ctx.clearRect(0, 0, w, h)
    this.renderBackgroundGradients(w, h)
    this.renderFilaments()
    this.renderParticles()
    this.renderProgressOrb()
    this.renderSupernova()

    this.animId = requestAnimationFrame(this.loop)
  }

  public destroy() {
    this.destroyed = true
    cancelAnimationFrame(this.animId)
  }
}
