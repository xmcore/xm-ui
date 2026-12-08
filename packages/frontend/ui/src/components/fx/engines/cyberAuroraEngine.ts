/**
 * 幻境灵壁 - 顶级赛博极光矩阵引擎 (Cyber Plasma Aurora Matrix)
 * 算法：多层体积等离子流体光幕 + 赛博透视网格地平线 + 地磁电离量子风暴 + 鼠标引力琴弦共振
 * 遵循规范：单文件 < 300 行、零 Emoji、60FPS 极清流畅
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface AuroraDust {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  alpha: number
  color: string
}

interface Comet {
  x: number
  y: number
  vx: number
  vy: number
  len: number
  alpha: number
  color: string
}

export class CyberAuroraEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private dusts: AuroraDust[] = []
  private comets: Comet[] = []
  private time = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
    this.initDusts()
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w
    this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d')!
  }

  private initDusts() {
    this.dusts = []
    const colors = ['#06b6d4', '#38bdf8', '#a855f7', '#ec4899', '#10b981', '#fbbf24']
    for (let i = 0; i < 220; i++) {
      this.dusts.push({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.3 - Math.random() * 0.8,
        size: Math.random() * 2.5 + 0.6,
        alpha: Math.random() * 0.8 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)],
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
        this.imgCtx.clearRect(0, 0, this.w, this.h)
        this.imgCtx.drawImage(img, 0, 0, this.w, this.h)
        resolve()
      }
      img.onerror = () => {
        this.imgCtx.fillStyle = '#020b18'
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
    const onLeave = () => { this.mouse.isHover = false }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    this.time += 0.018

    // 1. 底图以赛博深空冷调呈现
    ctx.drawImage(imgCanvas, 0, 0, w, h)
    ctx.fillStyle = 'rgba(3, 7, 18, 0.68)'
    ctx.fillRect(0, 0, w, h)

    // 2. 渲染 4 层体积等离子极光光幕 (Volumetric Aurora Ribbons)
    const layers = [
      { color1: 'rgba(6, 182, 212, 0.45)', color2: 'rgba(16, 185, 129, 0)', speed: 1.0, freq: 0.003, amp: 140, baseH: 0.35 },
      { color1: 'rgba(168, 85, 247, 0.42)', color2: 'rgba(56, 189, 248, 0)', speed: 0.7, freq: 0.002, amp: 180, baseH: 0.42 },
      { color1: 'rgba(236, 72, 153, 0.38)', color2: 'rgba(168, 85, 247, 0)', speed: 1.3, freq: 0.004, amp: 120, baseH: 0.50 },
      { color1: 'rgba(52, 211, 153, 0.35)', color2: 'rgba(6, 182, 212, 0)', speed: 0.5, freq: 0.0015, amp: 160, baseH: 0.30 },
    ]

    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    for (let l = 0; l < layers.length; l++) {
      const lay = layers[l]
      ctx.beginPath()
      ctx.moveTo(0, 0)

      for (let x = 0; x <= w; x += 12) {
        let waveY = h * lay.baseH +
          Math.sin(x * lay.freq + this.time * lay.speed) * lay.amp +
          Math.cos(x * lay.freq * 2.2 - this.time * 0.8) * (lay.amp * 0.4)

        // 鼠标地磁力场琴弦扰动
        if (this.mouse.isHover) {
          const dx = x - this.mouse.x
          const dy = waveY - this.mouse.y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 260) {
            const pull = (1 - dist / 260) * 90
            waveY += Math.sin(this.time * 6 + dist * 0.05) * pull
          }
        }

        ctx.lineTo(x, waveY)
      }
      ctx.lineTo(w, 0)
      ctx.closePath()

      const grad = ctx.createLinearGradient(0, 0, 0, h * 0.75)
      grad.addColorStop(0, lay.color1)
      grad.addColorStop(1, lay.color2)
      ctx.fillStyle = grad
      ctx.fill()
    }
    ctx.restore()

    // 3. 赛博透视网格地平线 (Cyber Wireframe Horizon)
    ctx.save()
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.28)'
    ctx.lineWidth = 1
    const gridY = h * 0.72

    // 地平线光带
    const horizonGrad = ctx.createLinearGradient(0, gridY - 2, 0, gridY + 2)
    horizonGrad.addColorStop(0, 'rgba(6, 182, 212, 0)')
    horizonGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.8)')
    horizonGrad.addColorStop(1, 'rgba(6, 182, 212, 0)')
    ctx.fillStyle = horizonGrad
    ctx.fillRect(0, gridY - 1, w, 2)

    // 透视纵深线
    const vanishX = w * 0.5
    for (let x = -w * 0.5; x <= w * 1.5; x += 60) {
      ctx.beginPath()
      ctx.moveTo(vanishX, gridY)
      ctx.lineTo(x, h)
      ctx.stroke()
    }

    // 透视水平线 (动态前进滚动)
    const gridOffset = (this.time * 40) % 30
    for (let y = gridY; y < h; y += 14 + (y - gridY) * 0.18) {
      const curY = y + gridOffset * ((y - gridY) / (h - gridY))
      if (curY < h) {
        ctx.beginPath()
        ctx.moveTo(0, curY)
        ctx.lineTo(w, curY)
        ctx.stroke()
      }
    }
    ctx.restore()

    // 4. 地磁量子光尘粒子
    for (let i = 0; i < this.dusts.length; i++) {
      const d = this.dusts[i]
      d.x += d.vx
      d.y += d.vy
      if (d.y < 0) { d.y = h; d.x = Math.random() * w }
      if (d.x < 0) d.x = w
      if (d.x > w) d.x = 0

      ctx.fillStyle = d.color
      ctx.globalAlpha = d.alpha * (0.6 + Math.sin(this.time * 3 + i) * 0.4)
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1.0

    // 5. 随机生成并渲染带电离子流星 (Comet Trails)
    if (Math.random() < 0.03 && this.comets.length < 4) {
      this.comets.push({
        x: Math.random() * w * 1.2,
        y: Math.random() * h * 0.3,
        vx: -6 - Math.random() * 8,
        vy: 3 + Math.random() * 4,
        len: 80 + Math.random() * 120,
        alpha: 1.0,
        color: Math.random() < 0.5 ? '#38bdf8' : '#a855f7',
      })
    }

    for (let i = this.comets.length - 1; i >= 0; i--) {
      const c = this.comets[i]
      c.x += c.vx
      c.y += c.vy
      c.alpha -= 0.02
      if (c.alpha <= 0 || c.x < -100 || c.y > h) {
        this.comets.splice(i, 1)
        continue
      }
      ctx.save()
      ctx.strokeStyle = c.color
      ctx.lineWidth = 1.8
      ctx.globalAlpha = c.alpha
      ctx.beginPath()
      ctx.moveTo(c.x, c.y)
      ctx.lineTo(c.x - c.vx * 8, c.y - c.vy * 8)
      ctx.stroke()
      ctx.restore()
    }

    // 6. 鼠标引力光环 HUD
    if (this.mouse.isHover) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(this.mouse.x, this.mouse.y, 45, 0, Math.PI * 2)
      ctx.stroke()

      ctx.fillStyle = '#38bdf8'
      ctx.font = 'bold 9px monospace'
      ctx.fillText('GEOMAGNETIC_RESONANCE', this.mouse.x + 52, this.mouse.y + 3)
    }
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    const loop = () => {
      if (!this.isRunning) return
      this.render()
      this.animFrameId = requestAnimationFrame(loop)
    }
    this.animFrameId = requestAnimationFrame(loop)
  }

  stop() {
    this.isRunning = false
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  resize(w: number, h: number) {
    this.initBuffers(w, h)
  }

  destroy() {
    this.stop()
  }
}
