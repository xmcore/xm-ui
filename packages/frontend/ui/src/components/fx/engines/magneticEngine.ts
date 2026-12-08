/**
 * 幻境灵壁 - 磁场向量流特效引擎 (Magnetic Vector Flow)
 * 算法：Sobel 边缘梯度提取 + 底图真实像素色彩自适应采样 + 物理磁力流线咬合纹理
 * 遵循规范：单文件 < 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';

import { type MagParticle, PARTICLE_COUNT, computeMagGradientField, drawMagneticFallbackBg } from './magneticHelpers'

export class MagneticEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private particles: MagParticle[] = []
  private gradientField!: Float32Array // [gx, gy, mag, r, g, b] 降采样网格
  private gridW = 0
  private gridH = 0
  private cellSize = 8
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, down: false }
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private imgData: ImageData | null = null
  private currentImg: HTMLImageElement | null = null
  private edgePoints: [number, number][] = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.initImgCanvas()
    this.bindEvents()
  }

  private initImgCanvas() {
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = this.w
    this.imgCanvas.height = this.h
    this.imgCtx = this.imgCanvas.getContext('2d', { willReadFrequently: true })!
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    await new Promise<void>((resolve) => {
      const img = new Image()
      if (!resolved.startsWith('data:') && !resolved.startsWith('blob:') && !resolved.startsWith('/')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => {
        this.currentImg = img
        this.updateImgCover(img)
        this.computeGradientField()
        this.initParticles()
        resolve()
      }
      img.onerror = () => {
        this.drawFallbackBackground()
        this.computeGradientField()
        this.initParticles()
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private updateImgCover(img: HTMLImageElement) {
    const { w, h, imgCtx } = this
    if (w <= 0 || h <= 0) return
    const imgW = img.naturalWidth || w
    const imgH = img.naturalHeight || h
    const scale = Math.max(w / imgW, h / imgH)
    const dw = imgW * scale, dh = imgH * scale
    const ox = (w - dw) / 2, oy = (h - dh) / 2
    imgCtx.clearRect(0, 0, w, h)
    imgCtx.drawImage(img, ox, oy, dw, dh)
    try {
      this.imgData = imgCtx.getImageData(0, 0, w, h)
    } catch {
      this.imgData = null
    }
  }

  private drawFallbackBackground() {
    drawMagneticFallbackBg(this.imgCtx, this.w, this.h)
    this.imgData = this.imgCtx.getImageData(0, 0, this.w, this.h)
  }

  private sampleColor(x: number, y: number): [number, number, number] {
    if (!this.imgData) return [56, 189, 248]
    const px = Math.max(0, Math.min(this.w - 1, Math.floor(x)))
    const py = Math.max(0, Math.min(this.h - 1, Math.floor(y)))
    const idx = (py * this.w + px) * 4
    const d = this.imgData.data
    return [d[idx] || 56, d[idx + 1] || 189, d[idx + 2] || 248]
  }

  private computeGradientField() {
    const res = computeMagGradientField(this.w, this.h, this.cellSize, this.imgData)
    this.gridW = res.gridW; this.gridH = res.gridH; this.gradientField = res.field; this.edgePoints = res.edgePoints
  }

  private initParticles() {
    this.particles = Array.from({ length: PARTICLE_COUNT }, () => this.newParticle())
  }

  private newParticle(): MagParticle {
    let x = Math.random() * this.w
    let y = Math.random() * this.h

    // 65% 概率优先诞生在底图边缘纹理处，紧密贴合图片物体轮廓
    if (this.edgePoints.length > 0 && Math.random() < 0.65) {
      const idx = Math.floor(Math.random() * this.edgePoints.length)
      const ep = this.edgePoints[idx]
      x = ep[0] + (Math.random() - 0.5) * 6
      y = ep[1] + (Math.random() - 0.5) * 6
    }

    const [r, g, b] = this.sampleColor(x, y)
    const maxLife = Math.floor(Math.random() * 50 + 25)
    return {
      x,
      y,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r,
      g,
      b,
      speed: Math.random() * 1.8 + 1.2,
      life: maxLife,
      maxLife,
    }
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return
      this.mouse.x = (e.clientX - r.left) * (this.w / r.width)
      this.mouse.y = (e.clientY - r.top) * (this.h / r.height)
    }
    const onDown = () => { this.mouse.down = true }
    const onUp = () => { this.mouse.down = false }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mousedown', onDown)
    this.canvas.addEventListener('mouseup', onUp)
  }

  private render() {
    const { ctx, w, h, particles, gradientField, gridW, gridH, cellSize, mouse, imgCanvas } = this

    // 1. 底图纹理与深邃暗夜氛围层深度共生（每帧微透明重印底图，保证壁纸永远清晰可辨且流光不散）
    if (imgCanvas) {
      ctx.save()
      ctx.globalAlpha = 0.05
      ctx.drawImage(imgCanvas, 0, 0, w, h)
      ctx.restore()
    }

    // 2. 极佳流动拖尾暗影
    ctx.fillStyle = 'rgba(6, 10, 20, 0.08)'
    ctx.fillRect(0, 0, w, h)

    if (!gradientField) return

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      const gx = Math.floor(p.x / cellSize)
      const gy = Math.floor(p.y / cellSize)

      let tx = 0, ty = 0, mag = 0
      if (gx >= 0 && gx < gridW && gy >= 0 && gy < gridH) {
        const cellIdx = (gy * gridW + gx) * 6
        tx = gradientField[cellIdx]
        ty = gradientField[cellIdx + 1]
        mag = gradientField[cellIdx + 2]
      }

      // 磁力切向推力
      p.vx = p.vx * 0.88 + tx * p.speed * (1 + mag * 0.04)
      p.vy = p.vy * 0.88 + ty * p.speed * (1 + mag * 0.04)

      // 鼠标磁极吸附与排斥力场
      const dx = mouse.x - p.x
      const dy = mouse.y - p.y
      const dist = Math.hypot(dx, dy)
      if (dist < 180 && dist > 1) {
        const force = (1 - dist / 180) * (mouse.down ? 4.2 : -2.2)
        p.vx += (dx / dist) * force
        p.vy += (dy / dist) * force
      }

      const prevX = p.x
      const prevY = p.y
      p.x += p.vx
      p.y += p.vy
      p.life--

      // 实时动态采样底图当前位置真实像素色彩，赋予防衰减霓虹增益
      const [cr, cg, cb] = this.sampleColor(p.x, p.y)
      p.r = Math.round(p.r * 0.85 + Math.min(255, cr * 1.25 + 18) * 0.15)
      p.g = Math.round(p.g * 0.85 + Math.min(255, cg * 1.25 + 18) * 0.15)
      p.b = Math.round(p.b * 0.85 + Math.min(255, cb * 1.25 + 18) * 0.15)

      // 绘制自发光流线
      const alpha = Math.sin((p.life / p.maxLife) * Math.PI) * 0.92
      ctx.beginPath()
      ctx.moveTo(prevX, prevY)
      ctx.lineTo(p.x, p.y)
      ctx.strokeStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha})`
      ctx.lineWidth = 1.35
      ctx.stroke()

      if (p.life <= 0 || p.x < 0 || p.x >= w || p.y < 0 || p.y >= h) {
        particles[i] = this.newParticle()
      }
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
    if (this.imgCanvas) {
      // 启动时先将底图沉底铺设，并覆以极轻的夜光保护层
      this.ctx.drawImage(this.imgCanvas, 0, 0, this.w, this.h)
      this.ctx.fillStyle = 'rgba(6, 10, 20, 0.45)'
      this.ctx.fillRect(0, 0, this.w, this.h)
    }
    this.loop()
  }

  stop() {
    this.isRunning = false
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  resize(w: number, h: number) {
    if (w <= 0 || h <= 0) return
    this.w = w
    this.h = h
    this.canvas.width = w
    this.canvas.height = h
    this.initImgCanvas()
    if (this.currentImg) {
      this.updateImgCover(this.currentImg)
    } else {
      this.drawFallbackBackground()
    }
    this.computeGradientField()
    this.initParticles()
  }

  destroy() {
    this.stop()
    this.particles = []
    this.edgePoints = []
    this.imgData = null
    this.currentImg = null
  }
}
