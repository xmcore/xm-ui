/**
 * 流光画卷 - 深海荧光浮游特效引擎 (Abyss Jellyfish Engine)
 * 算法：高清底图深海环境滤镜 + 自发光浮游生物群与水母动态骨骼流体游弋 + 交互式生物发光涟漪
 * 性能：粒子动力学与贝塞尔水母平滑曲线，60 FPS 流畅交互
 * 遵循规范：单文件 < 300 行、零 Emoji、零件化
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl, loadImageSafe } from './imageResolver';

interface Jellyfish {
  x: number
  y: number
  size: number
  vx: number
  vy: number
  pulsePhase: number
  pulseSpeed: number
  color: string
}

export class AbyssJellyEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private jellies: Jellyfish[] = []
  private plankton: { x: number; y: number; s: number; a: number }[] = []
  private time = 0
  private currentImg: HTMLImageElement | null = null
  private cleanupEvents: (() => void) | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
    this.initJellies()
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w
    this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d')!
  }

  private initJellies() {
    this.jellies = []
    const count = 7
    const colors = ['#14b8a6', '#06b6d4', '#8b5cf6', '#ec4899', '#38bdf8']
    for (let i = 0; i < count; i++) {
      this.jellies.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        size: 26 + Math.random() * 34,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.35 - Math.random() * 0.5,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseSpeed: 0.025 + Math.random() * 0.02,
        color: colors[i % colors.length],
      })
    }

    this.plankton = []
    for (let i = 0; i < 90; i++) {
      this.plankton.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        s: 1 + Math.random() * 2.5,
        a: 0.2 + Math.random() * 0.7,
      })
    }
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    const img = await loadImageSafe(resolved)
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      this.currentImg = img
      this.drawCover(img)
    } else {
      this.drawFallbackBg()
    }
    if (!this.isRunning) this.start()
  }

  private drawCover(img: HTMLImageElement) {
    const { w, h, imgCtx } = this
    if (w <= 0 || h <= 0) return
    const imgW = img.naturalWidth || w
    const imgH = img.naturalHeight || h
    const scale = Math.max(w / imgW, h / imgH)
    const dw = imgW * scale, dh = imgH * scale
    const ox = (w - dw) / 2, oy = (h - dh) / 2
    imgCtx.clearRect(0, 0, w, h)
    imgCtx.drawImage(img, ox, oy, dw, dh)
  }

  private drawFallbackBg() {
    const { w, h, imgCtx } = this
    const grad = imgCtx.createLinearGradient(0, 0, 0, h)
    grad.addColorStop(0, '#04101e')
    grad.addColorStop(1, '#020712')
    imgCtx.fillStyle = grad
    imgCtx.fillRect(0, 0, w, h)
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return
      this.mouse.x = (e.clientX - r.left) * (this.w / r.width)
      this.mouse.y = (e.clientY - r.top) * (this.h / r.height)
      this.mouse.isHover = true
    }
    const onLeave = () => {
      this.mouse.isHover = false
    }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.cleanupEvents = () => {
      this.canvas.removeEventListener('mousemove', onMove)
      this.canvas.removeEventListener('mouseleave', onLeave)
    }
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    this.time += 0.016

    // 1. 绘制底图并叠加深海透光环境滤镜
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(imgCanvas, 0, 0, w, h)

    // 深海暗调色调压制（保留原图细节与对比度，营造深邃神秘的夜光海底世界）
    ctx.fillStyle = 'rgba(2, 10, 24, 0.42)'
    ctx.fillRect(0, 0, w, h)

    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    // 2. 浮游发光微粒
    for (const p of this.plankton) {
      p.y -= 0.25
      if (p.y < -10) p.y = h + 10
      ctx.fillStyle = `rgba(20, 184, 166, ${p.a * (0.6 + Math.sin(this.time * 2 + p.x) * 0.4)})`
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2)
      ctx.fill()
    }

    // 3. 动态自发光水母游弋
    for (const j of this.jellies) {
      j.pulsePhase += j.pulseSpeed
      const contraction = Math.sin(j.pulsePhase)
      const currentVy = contraction > 0 ? j.vy * 2.2 : j.vy * 0.5
      j.y += currentVy
      j.x += j.vx + Math.sin(this.time + j.y * 0.01) * 0.35

      // 鼠标避让交互
      if (this.mouse.isHover) {
        const dx = j.x - this.mouse.x
        const dy = j.y - this.mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 140 && dist > 1) {
          const force = (1 - dist / 140) * 1.5
          j.x += (dx / dist) * force
          j.y += (dy / dist) * force
        }
      }

      if (j.y < -100) {
        j.y = h + 100
        j.x = Math.random() * w
      }

      // 绘制水母伞盖
      const bellWidth = j.size * (1 - contraction * 0.18)
      const bellHeight = j.size * 0.8 * (1 + contraction * 0.18)

      ctx.save()
      ctx.translate(j.x, j.y)

      const jGrad = ctx.createRadialGradient(0, -bellHeight * 0.3, 2, 0, 0, bellWidth)
      jGrad.addColorStop(0, 'rgba(255, 255, 255, 0.95)')
      jGrad.addColorStop(0.35, j.color)
      jGrad.addColorStop(1, 'rgba(20, 184, 166, 0)')

      ctx.fillStyle = jGrad
      ctx.beginPath()
      ctx.ellipse(0, 0, bellWidth, bellHeight, 0, Math.PI, 0)
      ctx.fill()

      // 触手飘动
      ctx.strokeStyle = j.color
      ctx.lineWidth = 1.5
      ctx.globalAlpha = 0.65
      for (let t = -2; t <= 2; t++) {
        const tx = t * (bellWidth * 0.35)
        ctx.beginPath()
        ctx.moveTo(tx, 0)
        ctx.bezierCurveTo(
          tx + Math.sin(this.time * 3 + t) * 15,
          bellHeight * 1.2,
          tx - Math.cos(this.time * 2 + t) * 15,
          bellHeight * 2.4,
          tx + Math.sin(this.time * 2) * 10,
          bellHeight * 3.5
        )
        ctx.stroke()
      }

      ctx.restore()
    }

    // 4. 鼠标触碰扩散生物发光水波
    if (this.mouse.isHover) {
      const mGrad = ctx.createRadialGradient(
        this.mouse.x,
        this.mouse.y,
        10,
        this.mouse.x,
        this.mouse.y,
        130
      )
      mGrad.addColorStop(0, 'rgba(20, 184, 166, 0.65)')
      mGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.22)')
      mGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')

      ctx.fillStyle = mGrad
      ctx.beginPath()
      ctx.arc(this.mouse.x, this.mouse.y, 130, 0, Math.PI * 2)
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
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  resize(w: number, h: number) {
    this.stop()
    this.initBuffers(w, h)
    this.initJellies()
    this.canvas.width = w
    this.canvas.height = h
    if (this.currentImg) {
      this.drawCover(this.currentImg)
    } else {
      this.drawFallbackBg()
    }
    this.start()
  }

  destroy() {
    this.stop()
    if (this.cleanupEvents) {
      this.cleanupEvents()
      this.cleanupEvents = null
    }
    this.jellies = []
    this.plankton = []
    this.currentImg = null
  }
}
