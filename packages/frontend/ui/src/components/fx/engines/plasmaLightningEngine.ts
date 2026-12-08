/**
 * 幻境灵壁 - 电浆雷暴链特效引擎 (Plasma Lightning Engine)
 * 算法：中点位移算法分形电弧 (Midpoint Displacement Lightning) + 电浆辉光电离场 + 鼠标导引高压放电
 * 性能：分形折线批量绘制与动态辉光，60 FPS 流畅交互
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface BoltSegment {
  x1: number
  y1: number
  x2: number
  y2: number
  alpha: number
  width: number
}

export class PlasmaLightningEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private bolts: BoltSegment[] = []
  private timer = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w
    this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d')!
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    await new Promise<void>((resolve) => {
      const img = new Image()
      if (!resolved.startsWith('data:') && !resolved.startsWith('blob:') && !resolved.startsWith('/')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => {
        this.imgCtx.clearRect(0, 0, this.w, this.h)
        this.imgCtx.drawImage(img, 0, 0, this.w, this.h)
        resolve()
      }
      img.onerror = () => {
        this.imgCtx.fillStyle = '#08051a'
        this.imgCtx.fillRect(0, 0, this.w, this.h)
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = (e.clientX - r.left) * (this.w / r.width)
      this.mouse.y = (e.clientY - r.top) * (this.h / r.height)
      this.mouse.isHover = true
    }
    const onLeave = () => {
      this.mouse.isHover = false
    }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
  }

  private generateLightning(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    displace: number,
    depth: number,
    results: BoltSegment[]
  ) {
    if (depth <= 0) {
      results.push({ x1, y1, x2, y2, alpha: 1, width: 2 })
      return
    }
    const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace
    const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace
    this.generateLightning(x1, y1, midX, midY, displace * 0.55, depth - 1, results)
    this.generateLightning(midX, midY, x2, y2, displace * 0.55, depth - 1, results)

    // 随机分支电弧
    if (Math.random() > 0.65 && depth >= 2) {
      const branchX = midX + (Math.random() - 0.5) * displace * 1.5
      const branchY = midY + (Math.random() - 0.5) * displace * 1.5
      this.generateLightning(midX, midY, branchX, branchY, displace * 0.45, depth - 2, results)
    }
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    this.timer++

    // 1. 底图绘制
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(imgCanvas, 0, 0, w, h)

    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    // 2. 定期生成电浆雷暴闪电
    if (this.timer % 12 === 0) {
      this.bolts = []
      const startX = this.mouse.isHover ? this.mouse.x : Math.random() * w
      const startY = this.mouse.isHover ? this.mouse.y : 0
      const endX = Math.random() * w
      const endY = h

      this.generateLightning(startX, startY, endX, endY, 160, 5, this.bolts)
    }

    // 3. 绘制发光电弧 (双层辉光)
    // 外层青紫辉光
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.45)'
    ctx.lineWidth = 6
    ctx.beginPath()
    for (const b of this.bolts) {
      ctx.moveTo(b.x1, b.y1)
      ctx.lineTo(b.x2, b.y2)
    }
    ctx.stroke()

    // 核心超亮电浆白线
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    for (const b of this.bolts) {
      ctx.moveTo(b.x1, b.y1)
      ctx.lineTo(b.x2, b.y2)
    }
    ctx.stroke()

    // 4. 鼠标高压特斯拉电极光晕
    if (this.mouse.isHover) {
      const mGrad = ctx.createRadialGradient(
        this.mouse.x,
        this.mouse.y,
        5,
        this.mouse.x,
        this.mouse.y,
        140
      )
      mGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)')
      mGrad.addColorStop(0.3, 'rgba(245, 158, 11, 0.5)')
      mGrad.addColorStop(0.7, 'rgba(139, 92, 246, 0.25)')
      mGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')

      ctx.fillStyle = mGrad
      ctx.beginPath()
      ctx.arc(this.mouse.x, this.mouse.y, 140, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }

  private loop = () => {
    if (!this.isRunning) return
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
    this.bolts = []
  }
}
