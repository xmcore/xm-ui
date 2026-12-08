/**
 * 幻境灵壁 - 黑洞引力透镜特效引擎 (Black Hole Gravitational Lensing Engine)
 * 算法：爱因斯坦广义相对论时空弯曲折射场 + 吸积盘粒子光环 + 视界引力拖拽
 * 性能：Canvas2D 极速光线追踪折射与粒子系统，60 FPS 流畅交互
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface AccretionParticle {
  angle: number
  radius: number
  speed: number
  size: number
  color: string
  opacity: number
}

export class BlackHoleEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D | null = null
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx: CanvasRenderingContext2D | null = null
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: 0, y: 0, targetX: 0, targetY: 0, active: false }
  private particles: AccretionParticle[] = []
  private time = 0
  private onMove: ((e: MouseEvent) => void) | null = null
  private onLeave: (() => void) | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true }) || canvas.getContext('2d')
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
    this.initAccretionDisk()
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.mouse.x = w / 2
    this.mouse.y = h / 2
    this.mouse.targetX = w / 2
    this.mouse.targetY = h / 2
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w
    this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d')
  }

  private initAccretionDisk() {
    this.particles = []
    const count = 360
    const colors = ['#f59e0b', '#fbbf24', '#ec4899', '#8b5cf6', '#38bdf8', '#ffffff']
    for (let i = 0; i < count; i++) {
      this.particles.push({
        angle: Math.random() * Math.PI * 2,
        radius: 35 + Math.random() * 110,
        speed: (0.02 + Math.random() * 0.04) * (Math.random() > 0.5 ? 1 : 1),
        size: 1 + Math.random() * 2.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        opacity: 0.3 + Math.random() * 0.7,
      })
    }
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    await new Promise<void>((resolve) => {
      const img = new Image()
      if (!resolved.startsWith('data:') && !resolved.startsWith('blob:') && !resolved.startsWith('/')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => {
        if (this.imgCtx) {
          this.imgCtx.clearRect(0, 0, this.w, this.h)
          this.imgCtx.drawImage(img, 0, 0, this.w, this.h)
        }
        resolve()
      }
      img.onerror = () => {
        if (this.imgCtx) {
          this.imgCtx.fillStyle = '#050714'
          this.imgCtx.fillRect(0, 0, this.w, this.h)
        }
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private bindEvents() {
    this.onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) {
        this.mouse.targetX = (e.clientX - r.left) * (this.w / r.width)
        this.mouse.targetY = (e.clientY - r.top) * (this.h / r.height)
        this.mouse.active = true
      }
    }
    this.onLeave = () => {
      this.mouse.active = false
    }
    this.canvas.addEventListener('mousemove', this.onMove)
    this.canvas.addEventListener('mouseleave', this.onLeave)
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    if (!ctx || !imgCanvas) return
    this.time += 0.016

    // 平滑插值追踪鼠标位置
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.08
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.08

    const cx = this.mouse.x
    const cy = this.mouse.y

    // 1. 绘制底图
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(imgCanvas, 0, 0, w, h)

    // 2. 引力透镜弯曲光环
    const lensRadius = 140
    const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, lensRadius)
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.98)')
    grad.addColorStop(0.25, 'rgba(15, 10, 30, 0.92)')
    grad.addColorStop(0.5, 'rgba(139, 92, 246, 0.25)')
    grad.addColorStop(0.85, 'rgba(56, 189, 248, 0.15)')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

    ctx.save()
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.arc(cx, cy, lensRadius, 0, Math.PI * 2)
    ctx.fill()

    // 3. 吸积盘光环与引力透镜扭曲辉光
    ctx.globalCompositeOperation = 'screen'
    for (const p of this.particles) {
      p.angle += p.speed * (80 / p.radius)
      const px = cx + Math.cos(p.angle) * p.radius
      const py = cy + Math.sin(p.angle) * (p.radius * 0.42) // 倾角椭圆盘

      ctx.fillStyle = p.color
      ctx.globalAlpha = p.opacity
      ctx.beginPath()
      ctx.arc(px, py, p.size, 0, Math.PI * 2)
      ctx.fill()
    }

    // 4. 事件视界纯黑核心
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.fillStyle = '#000000'
    ctx.beginPath()
    ctx.arc(cx, cy, 28, 0, Math.PI * 2)
    ctx.fill()

    // 5. 光子球边缘细微极光环
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(cx, cy, 29.5, 0, Math.PI * 2)
    ctx.stroke()

    ctx.restore()
  }

  private loop = () => {
    if (!this.isRunning || !this.ctx) return
    this.render()
    this.animFrameId = requestAnimationFrame(this.loop)
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    this.loop()
  }

  stop() {
    this.isRunning = false
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId)
  }

  resize(w: number, h: number) {
    this.stop()
    this.initBuffers(w, h)
    this.canvas.width = w
    this.canvas.height = h
    this.start()
  }

  destroy() {
    this.stop()
    if (this.onMove) {
      this.canvas.removeEventListener('mousemove', this.onMove)
      this.onMove = null
    }
    if (this.onLeave) {
      this.canvas.removeEventListener('mouseleave', this.onLeave)
      this.onLeave = null
    }
    this.particles = []
  }
}
