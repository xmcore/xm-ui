/**
 * 流光画卷 - 重力流沙雪崩特效引擎 (Sand Avalanche Engine)
 * 算法：高清底图衬底 + 图像微粒采样 + 真实的沙粒重力物理碰撞与鼠标雪崩坍塌
 * 遵循规范：单文件 < 300 行、零 Emoji、零件化
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl, loadImageSafe } from './imageResolver';

interface SandGrain {
  x: number; y: number; originX: number; originY: number
  vx: number; vy: number; r: number; g: number; b: number
  color: string; settled: boolean
}

export class SandAvalancheEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0;
  private h = 0;
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, px: -999, py: -999, isHover: false }
  private grains: SandGrain[] = []
  private step = 6
  private currentImg: HTMLImageElement | null = null
  private cleanupEvents: (() => void) | null = null
  private tick = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
  }

  private initBuffers(w: number, h: number) {
    this.w = w; this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w; this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d', { willReadFrequently: true })!
  }

  private drawCover(img: HTMLImageElement) {
    const { w, h, imgCtx } = this
    if (w <= 0 || h <= 0) return
    const imgW = img.naturalWidth || w, imgH = img.naturalHeight || h
    const scale = Math.max(w / imgW, h / imgH)
    const dw = imgW * scale, dh = imgH * scale
    imgCtx.clearRect(0, 0, w, h)
    imgCtx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh)
  }

  private triggerInitialCascade() {
    const len = this.grains.length
    if (len === 0) return
    const activeCount = Math.floor(len * 0.35)
    for (let i = 0; i < activeCount; i++) {
      const g = this.grains[i]
      if (g && Math.random() < 0.55) {
        g.settled = false
        g.vy = 2.0 + Math.random() * 3.8
        g.vx = (Math.random() - 0.5) * 2.5
      }
    }
  }

  private sampleImageToGrains() {
    this.grains = []
    const { w, h, imgCtx, step } = this
    let imgData: Uint8ClampedArray | null = null

    try {
      imgData = imgCtx.getImageData(0, 0, w, h).data
    } catch {
      // 容错降级
    }

    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        let r = 210, g = 170, b = 100
        if (imgData) {
          const i = (y * w + x) * 4
          r = imgData[i] ?? r
          g = imgData[i + 1] ?? g
          b = imgData[i + 2] ?? b
        }
        this.grains.push({
          x,
          y,
          originX: x,
          originY: y,
          vx: 0,
          vy: 0,
          r,
          g,
          b,
          color: `rgb(${r},${g},${b})`,
          settled: true,
        })
      }
    }
    this.triggerInitialCascade()
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    const img = await loadImageSafe(resolved)
    if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
      this.currentImg = img
      this.drawCover(img)
      this.sampleImageToGrains()
    } else {
      this.drawFallback()
    }
    if (!this.isRunning) this.start()
  }

  private drawFallback() {
    const { w, h, imgCtx } = this
    const grad = imgCtx.createLinearGradient(0, 0, w, h)
    grad.addColorStop(0, '#d97706')
    grad.addColorStop(1, '#92400e')
    imgCtx.fillStyle = grad
    imgCtx.fillRect(0, 0, w, h)
    this.sampleImageToGrains()
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return
      this.mouse.px = this.mouse.x
      this.mouse.py = this.mouse.y
      this.mouse.x = Math.round((e.clientX - r.left) * (this.w / r.width))
      this.mouse.y = Math.round((e.clientY - r.top) * (this.h / r.height))
      this.mouse.isHover = true
    }
    const onLeave = () => { this.mouse.isHover = false }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.cleanupEvents = () => {
      this.canvas.removeEventListener('mousemove', onMove)
      this.canvas.removeEventListener('mouseleave', onLeave)
    }
  }

  public setMousePosition(x: number, y: number, isDown?: boolean) {
    this.mouse.px = this.mouse.x
    this.mouse.py = this.mouse.y
    this.mouse.x = Math.round(x)
    this.mouse.y = Math.round(y)
    this.mouse.isHover = isDown !== false && x >= 0 && y >= 0
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    if (w <= 0 || h <= 0) return
    this.tick++

    // 1. 底图呈现与沙质哑光微粒感（有静态底图时绘制，视频透明叠层时跳过以透出视频）
    ctx.clearRect(0, 0, w, h)
    if (this.currentImg) {
      ctx.drawImage(imgCanvas, 0, 0, w, h)
      ctx.fillStyle = 'rgba(8, 12, 20, 0.22)'
      ctx.fillRect(0, 0, w, h)
    }

    const mouseX = this.mouse.x
    const mouseY = this.mouse.y
    const radius = 100
    const radiusSq = radius * radius

    // 默认自然环境重力流沙漫游焦点（即使未放置鼠标，画面也始终自发展现重力倾泻与雪崩坍塌）
    const t = this.tick * 0.018
    const autoRadius = 120
    const autoRadiusSq = autoRadius * autoRadius
    const autoX1 = (0.5 + Math.sin(t) * 0.32) * w
    const autoY1 = (0.42 + Math.cos(t * 1.2) * 0.22) * h
    const autoX2 = (0.5 + Math.cos(t * 0.9 + 1.8) * 0.35) * w
    const autoY2 = (0.52 + Math.sin(t * 1.1 + 1.0) * 0.24) * h

    // 顶部与高海拔自然连续落沙涌流
    if (this.tick % 3 === 0) {
      const dropCount = Math.min(25, Math.floor(this.grains.length * 0.003))
      const topHalfLimit = Math.floor(this.grains.length * 0.45)
      for (let k = 0; k < dropCount; k++) {
        const idx = Math.floor(Math.random() * topHalfLimit)
        const g = this.grains[idx]
        if (g && g.settled) {
          g.settled = false
          g.vy = 1.8 + Math.random() * 2.8
          g.vx = (Math.random() - 0.5) * 2.0
        }
      }
    }

    // 3. 物理重力流沙与雪崩下落模拟
    for (let i = 0; i < this.grains.length; i++) {
      const g = this.grains[i]

      // 交互 1：鼠标切入如指尖划过沙滩，引爆沙粒雪崩
      if (this.mouse.isHover) {
        const dx = g.x - mouseX
        const dy = g.y - mouseY
        const distSq = dx * dx + dy * dy
        if (distSq < radiusSq) {
          const dist = Math.sqrt(distSq) + 0.1
          const force = (1 - dist / radius) * 14
          g.vx += (dx / dist) * force + (Math.random() - 0.5) * 3
          g.vy += (dy / dist) * force * 0.4 + 3.5 // 顺重力倾泻下落
          g.settled = false
        }
      } else {
        // 交互 2：默认自然环境重力流沙漫游（确保默认呈现生动雪崩与流沙倾泻）
        const dx1 = g.x - autoX1, dy1 = g.y - autoY1
        const dSq1 = dx1 * dx1 + dy1 * dy1
        if (dSq1 < autoRadiusSq) {
          const dist1 = Math.sqrt(dSq1) + 0.1
          const f1 = (1 - dist1 / autoRadius) * 6.0
          g.vx += (dx1 / dist1) * f1 * 0.5 + (Math.random() - 0.5) * 1.5
          g.vy += (dy1 / dist1) * f1 * 0.3 + 2.5
          g.settled = false
        } else {
          const dx2 = g.x - autoX2, dy2 = g.y - autoY2
          const dSq2 = dx2 * dx2 + dy2 * dy2
          if (dSq2 < autoRadiusSq * 0.75) {
            const dist2 = Math.sqrt(dSq2) + 0.1
            const f2 = (1 - dist2 / (autoRadius * 0.86)) * 5.0
            g.vx += (dx2 / dist2) * f2 * 0.4 + (Math.random() - 0.5) * 1.2
            g.vy += (dy2 / dist2) * f2 * 0.3 + 2.2
            g.settled = false
          }
        }
      }

      // 重力加速度与下沉雪崩
      if (!g.settled) {
        g.vy += 0.45 // 重力
        g.vx *= 0.92 // 侧向摩擦阻尼
        g.vy *= 0.93 // 空气与沙粒粘滞阻尼

        g.x += g.vx
        g.y += g.vy

        // 沙粒弹性记忆回聚（缓缓平复归位，形成优雅动态流沙循环）
        g.vx += (g.originX - g.x) * 0.022
        g.vy += (g.originY - g.y) * 0.022

        if (
          Math.abs(g.x - g.originX) < 0.8 &&
          Math.abs(g.y - g.originY) < 0.8 &&
          Math.abs(g.vx) < 0.25 &&
          Math.abs(g.vy) < 0.25
        ) {
          g.x = g.originX
          g.y = g.originY
          g.settled = true
        }

        // 仅对活动中的雪崩沙粒绘制动态崩塌颗粒与光影，静止沙粒无缝融入底图
        ctx.fillStyle = g.color
        ctx.fillRect(g.x, g.y, this.step - 1, this.step - 1)
      }
    }
  }

  private loop = () => {
    if (!this.isRunning) return
    this.render()
    this.animFrameId = requestAnimationFrame(this.loop)
  }

  start() { if (!this.isRunning) { this.isRunning = true; this.loop() } }
  stop() { this.isRunning = false; if (this.animFrameId) { cancelAnimationFrame(this.animFrameId); this.animFrameId = null } }

  resize(w: number, h: number) {
    this.stop()
    this.initBuffers(w, h)
    this.canvas.width = w; this.canvas.height = h
    if (this.currentImg) { this.drawCover(this.currentImg); this.sampleImageToGrains() }
    else { this.drawFallback() }
    this.start()
  }

  destroy() {
    this.stop()
    if (this.cleanupEvents) { this.cleanupEvents(); this.cleanupEvents = null }
    this.grains = []
    this.currentImg = null
  }
}
