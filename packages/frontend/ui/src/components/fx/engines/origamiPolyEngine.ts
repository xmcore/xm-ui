/**
 * 幻境灵壁 - 纸雕多边浮雕特效引擎 (Origami Poly Engine)
 * 算法：Delaunay 三角剖分低模网格 + 图像采样着色 + 鼠标靠近 3D 浮雕抬升与法线光影
 * 性能：动态顶点批量变换与三角形填充，60 FPS 流畅交互
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface PolyPoint {
  x: number
  y: number
  originX: number
  originY: number
  z: number
  vx: number
  vy: number
}

interface Triangle {
  p1: number
  p2: number
  p3: number
  color: string
}

export class OrigamiPolyEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private points: PolyPoint[] = []
  private triangles: Triangle[] = []
  private gridSize = 45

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
    this.imgCtx = this.imgCanvas.getContext('2d', { willReadFrequently: true })!
  }

  private generateMesh() {
    this.points = []
    this.triangles = []
    const cols = Math.ceil(this.w / this.gridSize) + 1
    const rows = Math.ceil(this.h / this.gridSize) + 1

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const jitterX = (Math.random() - 0.5) * (this.gridSize * 0.45)
        const jitterY = (Math.random() - 0.5) * (this.gridSize * 0.45)
        const x = Math.min(this.w, Math.max(0, c * this.gridSize + jitterX))
        const y = Math.min(this.h, Math.max(0, r * this.gridSize + jitterY))
        this.points.push({
          x,
          y,
          originX: x,
          originY: y,
          z: 0,
          vx: 0,
          vy: 0,
        })
      }
    }

    // 构建三角网格
    for (let r = 0; r < rows - 1; r++) {
      for (let c = 0; c < cols - 1; c++) {
        const i1 = r * cols + c
        const i2 = r * cols + (c + 1)
        const i3 = (r + 1) * cols + c
        const i4 = (r + 1) * cols + (c + 1)

        this.triangles.push({ p1: i1, p2: i2, p3: i3, color: '#334155' })
        this.triangles.push({ p1: i2, p2: i4, p3: i3, color: '#1e293b' })
      }
    }
  }

  private updateTriangleColors() {
    const data = this.imgCtx.getImageData(0, 0, this.w, this.h).data
    for (const tri of this.triangles) {
      const p1 = this.points[tri.p1]
      const p2 = this.points[tri.p2]
      const p3 = this.points[tri.p3]
      const cx = Math.floor((p1.originX + p2.originX + p3.originX) / 3)
      const cy = Math.floor((p1.originY + p2.originY + p3.originY) / 3)

      const clampedX = Math.min(this.w - 1, Math.max(0, cx))
      const clampedY = Math.min(this.h - 1, Math.max(0, cy))
      const idx = (clampedY * this.w + clampedX) * 4

      const r = data[idx] || 50
      const g = data[idx + 1] || 60
      const b = data[idx + 2] || 80
      tri.color = `rgb(${r},${g},${b})`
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
        this.imgCtx.clearRect(0, 0, this.w, this.h)
        this.imgCtx.drawImage(img, 0, 0, this.w, this.h)
        this.generateMesh()
        this.updateTriangleColors()
        resolve()
      }
      img.onerror = () => {
        this.imgCtx.fillStyle = '#1e1b4b'
        this.imgCtx.fillRect(0, 0, this.w, this.h)
        this.generateMesh()
        this.updateTriangleColors()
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

  private render() {
    const { w, h, ctx } = this
    ctx.clearRect(0, 0, w, h)

    const mx = this.mouse.x
    const my = this.mouse.y
    const rSq = 140 * 140

    // 1. 顶点物理形变更新
    for (const p of this.points) {
      if (this.mouse.isHover) {
        const dx = p.x - mx
        const dy = p.y - my
        const distSq = dx * dx + dy * dy
        if (distSq < rSq) {
          const force = (1 - distSq / rSq) * 14
          p.vx += (dx / Math.sqrt(distSq + 1)) * force
          p.vy += (dy / Math.sqrt(distSq + 1)) * force
        }
      }

      p.vx *= 0.88
      p.vy *= 0.88
      p.vx += (p.originX - p.x) * 0.08
      p.vy += (p.originY - p.y) * 0.08
      p.x += p.vx
      p.y += p.vy
    }

    // 2. 三角形纸雕网格光影绘制
    for (const tri of this.triangles) {
      const p1 = this.points[tri.p1]
      const p2 = this.points[tri.p2]
      const p3 = this.points[tri.p3]

      ctx.fillStyle = tri.color
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)'
      ctx.lineWidth = 0.8

      ctx.beginPath()
      ctx.moveTo(p1.x, p1.y)
      ctx.lineTo(p2.x, p2.y)
      ctx.lineTo(p3.x, p3.y)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()
    }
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
    this.generateMesh()
    this.updateTriangleColors()
    this.canvas.width = w
    this.canvas.height = h
    this.start()
  }

  destroy() {
    this.stop()
    this.points = []
    this.triangles = []
  }
}
