/**
 * 幻境灵壁 - 梵高流动画特效引擎 (Van Gogh Living Painting Engine)
 * 算法：Perlin Noise 向量场 + 图片颜色采样 + Canvas2D 动态笔触
 * 视觉参考："星月夜"——数千条活动笔触沿噪声向量流动，颜色来自图片原始采样
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface Stroke {
  x: number
  y: number
  r: number
  g: number
  b: number
  speed: number
  length: number
  life: number
  maxLife: number
}

const STROKE_COUNT = 3000
const BASE_SPEED = 1.2

// 极简 Perlin Noise 实现（2D + 时间维度）
function fade(t: number) { return t * t * t * (t * (t * 6 - 15) + 10) }
function lerp(a: number, b: number, t: number) { return a + t * (b - a) }
const P = new Uint8Array(512)
;(function () {
  const p = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255]
})()

function grad(hash: number, x: number, y: number) {
  const h = hash & 3
  const u = h < 2 ? x : y
  const v = h < 2 ? y : x
  return ((h & 1) ? -u : u) + ((h & 2) ? -v : v)
}

function noise2D(x: number, y: number): number {
  const xi = Math.floor(x) & 255
  const yi = Math.floor(y) & 255
  const xf = x - Math.floor(x)
  const yf = y - Math.floor(y)
  const u = fade(xf), v = fade(yf)
  const a = P[xi] + yi, b = P[xi + 1] + yi
  return lerp(
    lerp(grad(P[a], xf, yf), grad(P[b], xf - 1, yf), u),
    lerp(grad(P[a + 1], xf, yf - 1), grad(P[b + 1], xf - 1, yf - 1), u),
    v
  )
}

export class VanGoghEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private strokes: Stroke[] = []
  private imgData: ImageData | null = null
  private animFrameId: number | null = null
  private isRunning = false
  private time = 0
  private mouse = { x: -999, y: -999, down: false }
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.bindEvents()
  }

  private currentImg: HTMLImageElement | null = null

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    await new Promise<void>((resolve) => {
      const img = new Image()
      if (!resolved.startsWith('data:') && !resolved.startsWith('blob:') && !resolved.startsWith('/')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => {
        this.currentImg = img
        this.updateImgDataCover(img)
        this.initStrokes()
        resolve()
      }
      img.onerror = () => { this.initStrokes(); resolve() }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private updateImgDataCover(img: HTMLImageElement) {
    if (this.w <= 0 || this.h <= 0) return
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = this.w
    this.imgCanvas.height = this.h
    this.imgCtx = this.imgCanvas.getContext('2d', { willReadFrequently: true })!
    const imgW = img.naturalWidth || this.w
    const imgH = img.naturalHeight || this.h
    const scale = Math.max(this.w / imgW, this.h / imgH)
    const drawW = imgW * scale
    const drawH = imgH * scale
    const offsetX = (this.w - drawW) / 2
    const offsetY = (this.h - drawH) / 2
    this.imgCtx.clearRect(0, 0, this.w, this.h)
    this.imgCtx.drawImage(img, offsetX, offsetY, drawW, drawH)
    try { this.imgData = this.imgCtx.getImageData(0, 0, this.w, this.h) } catch { this.imgData = null }
  }

  private sampleColor(x: number, y: number): [number, number, number] {
    if (!this.imgData) return [80, 120, 200]
    const px = Math.min(this.w - 1, Math.max(0, Math.round(x)))
    const py = Math.min(this.h - 1, Math.max(0, Math.round(y)))
    const i = (py * this.w + px) * 4
    return [this.imgData.data[i], this.imgData.data[i + 1], this.imgData.data[i + 2]]
  }

  private initStrokes() {
    this.strokes = Array.from({ length: STROKE_COUNT }, () => this.newStroke())
  }

  private newStroke(): Stroke {
    const x = Math.random() * this.w
    const y = Math.random() * this.h
    const [r, g, b] = this.sampleColor(x, y)
    const life = Math.round(Math.random() * 80 + 20)
    return { x, y, r, g, b, speed: Math.random() * BASE_SPEED + 0.5, length: Math.random() * 18 + 8, life, maxLife: life }
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = (e.clientX - r.left) * (this.w / r.width)
      this.mouse.y = (e.clientY - r.top) * (this.h / r.height)
    }
    const onDown = () => { this.mouse.down = true }
    const onUp = () => { this.mouse.down = false }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mousedown', onDown)
    this.canvas.addEventListener('mouseup', onUp)
  }

  private renderFrame() {
    const { ctx, w, h, strokes, time } = this
    if (!ctx || w <= 0 || h <= 0) return

    // 拖尾效果：有底图使用微暗淡出；视频/透明叠层使用 destination-out 擦除，杜绝黑斑累积
    if (this.currentImg) {
      ctx.fillStyle = 'rgba(8,10,18,0.04)'
      ctx.fillRect(0, 0, w, h)
    } else {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.06)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'source-over'
    }

    for (let i = 0; i < strokes.length; i++) {
      const s = strokes[i]
      // Perlin Noise 决定流向（叠加时间维度形成流动感）
      const nx = s.x * 0.006, ny = s.y * 0.006
      const angle = noise2D(nx + time * 0.003, ny) * Math.PI * 2
      // 鼠标吸引力
      let vx = Math.cos(angle) * s.speed
      let vy = Math.sin(angle) * s.speed
      if (this.mouse.down && Math.hypot(s.x - this.mouse.x, s.y - this.mouse.y) < 160) {
        const dx = this.mouse.x - s.x, dy = this.mouse.y - s.y
        const dist = Math.hypot(dx, dy) + 1
        vx += (dx / dist) * 3
        vy += (dy / dist) * 3
      }

      // 绘制笔触（椭圆形斜线）
      const alpha = Math.min(1, s.life / (s.maxLife * 0.4)) * 0.75
      ctx.save()
      ctx.translate(s.x, s.y)
      ctx.rotate(angle)
      ctx.strokeStyle = `rgba(${s.r},${s.g},${s.b},${alpha})`
      ctx.lineWidth = Math.random() * 2 + 1
      ctx.beginPath()
      ctx.moveTo(-s.length / 2, 0)
      ctx.lineTo(s.length / 2, 0)
      ctx.stroke()
      ctx.restore()

      s.x += vx; s.y += vy
      s.life--
      if (s.life <= 0 || s.x < 0 || s.x > w || s.y < 0 || s.y > h) {
        strokes[i] = this.newStroke()
      } else {
        // 动态更新笔触颜色（靠近图片当前位置的颜色）
        const [r, g, b] = this.sampleColor(s.x, s.y)
        s.r = Math.round(s.r * 0.9 + r * 0.1)
        s.g = Math.round(s.g * 0.9 + g * 0.1)
        s.b = Math.round(s.b * 0.9 + b * 0.1)
      }
    }
    this.time++
  }

  private loop = () => {
    if (!this.isRunning) return
    this.renderFrame()
    this.animFrameId = requestAnimationFrame(this.loop)
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    // 先画一帧底图作为背景（若无底图则清空透明通道，透出底层视频）
    if (this.currentImg && this.imgCanvas) {
      this.ctx.drawImage(this.imgCanvas, 0, 0, this.w, this.h)
    } else {
      this.ctx.clearRect(0, 0, this.w, this.h)
    }
    this.loop()
  }

  stop() {
    this.isRunning = false
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId)
  }

  resize(w: number, h: number) {
    if (w <= 0 || h <= 0) return
    this.w = w; this.h = h
    this.canvas.width = w; this.canvas.height = h
    if (this.currentImg) {
      this.updateImgDataCover(this.currentImg)
    }
    this.initStrokes()
  }

  destroy() {
    this.stop()
    this.strokes = []
    this.imgData = null
  }
}
