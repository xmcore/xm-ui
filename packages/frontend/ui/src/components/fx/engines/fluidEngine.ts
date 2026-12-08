/**
 * 流光画卷 - 液态光流特效引擎 (Fluid Light Engine)
 * 算法：底图亮度旋度流场 (Curl Vector Flow) + 晶莹流体光子 + 高清流线微轨迹
 * 视觉：高清底图衬底，数千颗锐利璀璨的夜光流体微粒沿着画卷纹理流淌穿梭，鼠标激起流体旋涡
 * 遵循规范：单文件 < 300 行、零 Emoji、零件化
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl, loadImageSafe } from './imageResolver';

interface FluidParticle {
  x: number
  y: number
  px: number
  py: number
  vx: number
  vy: number
  r: number
  g: number
  b: number
  size: number
  speed: number
  alpha: number
  baseAlpha: number
}

const PARTICLE_COUNT = 2400

export class FluidEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private particles: FluidParticle[] = []
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, px: -999, py: -999, down: false, speed: 0 }
  private currentImg: HTMLImageElement | null = null
  private bgCanvas: HTMLCanvasElement
  private bgCtx: CanvasRenderingContext2D
  private imgData: Uint8ClampedArray | null = null
  private cleanupEvents: (() => void) | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.bgCanvas = document.createElement('canvas')
    this.bgCanvas.width = this.w
    this.bgCanvas.height = this.h
    this.bgCtx = this.bgCanvas.getContext('2d', { willReadFrequently: true })!
    this.bindEvents()
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const curX = Math.round((e.clientX - rect.left) * (this.w / rect.width))
      const curY = Math.round((e.clientY - rect.top) * (this.h / rect.height))
      const dx = curX - (this.mouse.px > 0 ? this.mouse.px : curX)
      const dy = curY - (this.mouse.py > 0 ? this.mouse.py : curY)
      this.mouse.speed = Math.hypot(dx, dy)
      this.mouse.px = this.mouse.x
      this.mouse.py = this.mouse.y
      this.mouse.x = curX
      this.mouse.y = curY
    }
    const onDown = () => { this.mouse.down = true }
    const onUp = () => { this.mouse.down = false }
    const onLeave = () => { this.mouse.x = -999; this.mouse.y = -999; this.mouse.down = false }

    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mousedown', onDown)
    this.canvas.addEventListener('mouseup', onUp)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.cleanupEvents = () => {
      this.canvas.removeEventListener('mousemove', onMove)
      this.canvas.removeEventListener('mousedown', onDown)
      this.canvas.removeEventListener('mouseup', onUp)
      this.canvas.removeEventListener('mouseleave', onLeave)
    }
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    const img = await loadImageSafe(resolved)
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      this.currentImg = img
      this.updateBgCanvas(img)
      this.spawnParticles()
    }
    this.drawBaseFrame()
    if (!this.isRunning) this.start()
  }

  private updateBgCanvas(img: HTMLImageElement) {
    const { w, h, bgCtx } = this
    if (w <= 0 || h <= 0) return
    this.bgCanvas.width = w
    this.bgCanvas.height = h
    const imgW = img.naturalWidth || w
    const imgH = img.naturalHeight || h
    const scale = Math.max(w / imgW, h / imgH)
    const dw = imgW * scale, dh = imgH * scale
    const ox = (w - dw) / 2, oy = (h - dh) / 2
    bgCtx.clearRect(0, 0, w, h)
    bgCtx.drawImage(img, ox, oy, dw, dh)
    this.imgData = bgCtx.getImageData(0, 0, w, h).data
  }

  private spawnParticles() {
    const { w, h, imgData } = this
    this.particles = []
    if (!imgData || w <= 0 || h <= 0) return

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = Math.random() * w
      const y = Math.random() * h
      const idx = (Math.floor(y) * w + Math.floor(x)) * 4
      const r = imgData[idx] || 120
      const g = imgData[idx + 1] || 160
      const b = imgData[idx + 2] || 240
      const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255

      this.particles.push({
        x,
        y,
        px: x,
        py: y,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8,
        r: Math.min(255, Math.round(r * 1.25)),
        g: Math.min(255, Math.round(g * 1.25)),
        b: Math.min(255, Math.round(b * 1.35)),
        size: 1.2 + Math.random() * 1.8 + lum * 1.2,
        speed: 0.6 + Math.random() * 0.8 + lum * 0.6,
        alpha: 0.4 + Math.random() * 0.5 + lum * 0.2,
        baseAlpha: 0.4 + Math.random() * 0.5,
      })
    }
  }

  private drawBaseFrame() {
    if (this.currentImg) {
      this.ctx.drawImage(this.bgCanvas, 0, 0, this.w, this.h)
    } else {
      this.ctx.fillStyle = '#0f172a'
      this.ctx.fillRect(0, 0, this.w, this.h)
    }
  }

  private render() {
    const { ctx, w, h, particles, mouse, imgData, bgCanvas } = this
    if (w <= 0 || h <= 0) return

    ctx.globalCompositeOperation = 'source-over'
    ctx.drawImage(bgCanvas, 0, 0, w, h)
    ctx.fillStyle = 'rgba(8, 12, 22, 0.28)'
    ctx.fillRect(0, 0, w, h)

    const isHover = mouse.x > 0 && mouse.y > 0
    const mRadius = mouse.down ? 240 : 160
    const mForce = mouse.down ? 3.5 : 1.5

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      p.px = p.x
      p.py = p.y

      let fx = 0, fy = 0
      if (imgData) {
        const cx = Math.max(1, Math.min(w - 2, Math.floor(p.x)))
        const cy = Math.max(1, Math.min(h - 2, Math.floor(p.y)))
        const iLeft = (cy * w + (cx - 1)) * 4
        const iRight = (cy * w + (cx + 1)) * 4
        const iTop = ((cy - 1) * w + cx) * 4
        const iBottom = ((cy + 1) * w + cx) * 4
        const lumL = imgData[iLeft] * 0.3 + imgData[iLeft + 1] * 0.59 + imgData[iLeft + 2] * 0.11
        const lumR = imgData[iRight] * 0.3 + imgData[iRight + 1] * 0.59 + imgData[iRight + 2] * 0.11
        const lumT = imgData[iTop] * 0.3 + imgData[iTop + 1] * 0.59 + imgData[iTop + 2] * 0.11
        const lumB = imgData[iBottom] * 0.3 + imgData[iBottom + 1] * 0.59 + imgData[iBottom + 2] * 0.11

        const gx = (lumR - lumL) / 255
        const gy = (lumB - lumT) / 255
        fx = -gy * 1.4
        fy = gx * 1.4
      }

      fx += Math.sin(p.y * 0.02 + performance.now() * 0.0012) * 0.35
      fy += Math.cos(p.x * 0.02 + performance.now() * 0.0012) * 0.35

      if (isHover) {
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < mRadius && dist > 1) {
          const ratio = (1 - dist / mRadius)
          const angle = Math.atan2(dy, dx)
          const tangentX = -Math.sin(angle)
          const tangentY = Math.cos(angle)
          const radial = mouse.down ? -0.8 : 0.4
          p.vx += (tangentX * 2.2 + (dx / dist) * radial) * ratio * mForce
          p.vy += (tangentY * 2.2 + (dy / dist) * radial) * ratio * mForce
        }
      }

      p.vx = (p.vx + fx * 0.25) * 0.92
      p.vy = (p.vy + fy * 0.25) * 0.92
      p.x += p.vx * p.speed
      p.y += p.vy * p.speed

      if (p.x < 0) { p.x += w; p.px = p.x }
      if (p.x >= w) { p.x -= w; p.px = p.x }
      if (p.y < 0) { p.y += h; p.py = p.y }
      if (p.y >= h) { p.y -= h; p.py = p.y }

      ctx.beginPath()
      ctx.moveTo(p.px, p.py)
      ctx.lineTo(p.x, p.y)
      ctx.strokeStyle = `rgba(${p.r}, ${p.g}, ${p.b}, ${p.alpha * 0.7})`
      ctx.lineWidth = p.size
      ctx.lineCap = 'round'
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(255, 255, 255, ${p.alpha * 0.9})`
      ctx.fill()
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
    this.drawBaseFrame()
    this.animFrameId = requestAnimationFrame(this.loop)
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
    if (this.currentImg) {
      this.updateBgCanvas(this.currentImg)
      this.spawnParticles()
    }
    this.drawBaseFrame()
  }

  destroy() {
    this.stop()
    if (this.cleanupEvents) {
      this.cleanupEvents()
      this.cleanupEvents = null
    }
    this.particles = []
    this.currentImg = null
    this.imgData = null
  }
}
