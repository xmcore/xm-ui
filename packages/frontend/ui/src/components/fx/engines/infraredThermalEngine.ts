/**
 * 幻境灵壁 - 顶级军工红外热成像光谱引擎 (Infrared Thermal Engine)
 * 算法：FLIR Ironbow 伪彩映射 + 动态热对流热浪 + AI 极值温度追踪 HUD + 鼠标战术热成像探测仪
 * 遵循规范：单文件 < 300 行、零 Emoji、60FPS 流畅
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
export class InfraredThermalEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private lut: Uint8ClampedArray = new Uint8ClampedArray(256 * 3)
  private time = 0
  private maxHeatPos = { x: 0, y: 0, val: 0 }
  private minHeatPos = { x: 0, y: 0, val: 255 }

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.initLut()
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
  }

  private initLut() {
    for (let i = 0; i < 256; i++) {
      const t = i / 255
      let r = 0, g = 0, b = 0
      if (t < 0.2) {
        r = Math.floor(t * 5 * 30)
        g = 0
        b = Math.floor(t * 5 * 160 + 20)
      } else if (t < 0.45) {
        const st = (t - 0.2) / 0.25
        r = Math.floor(30 + st * 170)
        g = 0
        b = Math.floor(180 - st * 80)
      } else if (t < 0.7) {
        const st = (t - 0.45) / 0.25
        r = Math.floor(200 + st * 55)
        g = Math.floor(st * 160)
        b = Math.floor(100 - st * 100)
      } else if (t < 0.9) {
        const st = (t - 0.7) / 0.2
        r = 255
        g = Math.floor(160 + st * 85)
        b = Math.floor(st * 80)
      } else {
        const st = (t - 0.9) / 0.1
        r = 255
        g = 245 + Math.floor(st * 10)
        b = Math.floor(80 + st * 175)
      }
      this.lut[i * 3] = r
      this.lut[i * 3 + 1] = g
      this.lut[i * 3 + 2] = b
    }
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = Math.min(w, 960)
    this.imgCanvas.height = Math.min(h, 540)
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
        const sw = this.imgCanvas.width
        const sh = this.imgCanvas.height
        this.imgCtx.clearRect(0, 0, sw, sh)
        this.imgCtx.drawImage(img, 0, 0, sw, sh)
        this.detectExtremes()
        resolve()
      }
      img.onerror = () => {
        this.imgCtx.fillStyle = '#060012'
        this.imgCtx.fillRect(0, 0, this.imgCanvas.width, this.imgCanvas.height)
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private detectExtremes() {
    const sw = this.imgCanvas.width
    const sh = this.imgCanvas.height
    if (sw === 0 || sh === 0) return
    const src = this.imgCtx.getImageData(0, 0, sw, sh).data
    let maxV = -1, minV = 999
    let maxIdx = 0, minIdx = 0
    const step = 8
    for (let y = 0; y < sh; y += step) {
      for (let x = 0; x < sw; x += step) {
        const i = (y * sw + x) * 4
        const bri = Math.floor(src[i] * 0.299 + src[i + 1] * 0.587 + src[i + 2] * 0.114)
        if (bri > maxV) { maxV = bri; maxIdx = y * sw + x }
        if (bri < minV) { minV = bri; minIdx = y * sw + x }
      }
    }
    this.maxHeatPos = { x: (maxIdx % sw) * (this.w / sw), y: Math.floor(maxIdx / sw) * (this.h / sh), val: maxV }
    this.minHeatPos = { x: (minIdx % sw) * (this.w / sw), y: Math.floor(minIdx / sw) * (this.h / sh), val: minV }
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
    if (w === 0 || h === 0) return
    this.time += 0.03
    const sw = imgCanvas.width
    const sh = imgCanvas.height

    const src = this.imgCtx.getImageData(0, 0, sw, sh)
    const sd = src.data
    const out = this.imgCtx.createImageData(sw, sh)
    const od = out.data
    const len = sw * sh

    const mx = this.mouse.x * (sw / w)
    const my = this.mouse.y * (sh / h)
    const rSq = (sw * 0.18) ** 2
    const heatWave = Math.sin(this.time * 2) * 6

    for (let i = 0; i < len; i++) {
      const px = i % sw
      const py = Math.floor(i / sw)
      let bri = Math.floor(sd[i * 4] * 0.299 + sd[i * 4 + 1] * 0.587 + sd[i * 4 + 2] * 0.114)

      // 热对流波纹微扰动
      const wave = Math.sin(py * 0.05 + this.time * 3) * Math.cos(px * 0.05 + this.time * 2) * 8
      bri = Math.min(255, Math.max(0, bri + wave + heatWave))

      if (this.mouse.isHover) {
        const distSq = (px - mx) ** 2 + (py - my) ** 2
        if (distSq < rSq) {
          const heat = Math.floor((1 - distSq / rSq) * 140)
          bri = Math.min(255, bri + heat)
        }
      }

      const lIdx = Math.floor(bri) * 3
      od[i * 4] = this.lut[lIdx]
      od[i * 4 + 1] = this.lut[lIdx + 1]
      od[i * 4 + 2] = this.lut[lIdx + 2]
      od[i * 4 + 3] = 255
    }

    // 渲染主红外图像
    this.imgCtx.putImageData(out, 0, 0)
    ctx.drawImage(imgCanvas, 0, 0, w, h)

    // 绘制战术红外 HUD 覆盖层
    this.drawTacticalHUD(w, h)
  }

  private drawTacticalHUD(w: number, h: number) {
    const { ctx } = this
    ctx.save()

    // 1. 战术准星与极值标记
    const mx = this.maxHeatPos.x
    const my = this.maxHeatPos.y
    ctx.strokeStyle = '#ef4444'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(mx, my, 12, 0, Math.PI * 2)
    ctx.moveTo(mx - 18, my); ctx.lineTo(mx + 18, my)
    ctx.moveTo(mx, my - 18); ctx.lineTo(mx, my + 18)
    ctx.stroke()
    ctx.fillStyle = '#ef4444'
    ctx.font = '10px monospace'
    ctx.fillText(`MAX: +${((this.maxHeatPos.val / 255) * 60 + 20).toFixed(1)}°C [HOTSPOT]`, mx + 16, my - 4)

    // 2. 鼠标探测器光圈与实时测温
    if (this.mouse.isHover) {
      const cx = this.mouse.x, cy = this.mouse.y
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
      ctx.setLineDash([4, 4])
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(cx, cy, 45, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])

      // 实时十字测温线
      ctx.strokeStyle = '#38bdf8'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(cx - 24, cy); ctx.lineTo(cx + 24, cy)
      ctx.moveTo(cx, cy - 24); ctx.lineTo(cx, cy + 24)
      ctx.stroke()

      // 温度信息面板
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
      ctx.strokeStyle = '#38bdf8'
      ctx.fillRect(cx + 35, cy - 35, 120, 48)
      ctx.strokeRect(cx + 35, cy - 35, 120, 48)
      ctx.fillStyle = '#38bdf8'
      ctx.font = '11px monospace'
      ctx.fillText(`TEMP: +${(42.5 + Math.sin(this.time * 5) * 1.8).toFixed(1)}°C`, cx + 42, cy - 18)
      ctx.fillStyle = '#f59e0b'
      ctx.font = '9px monospace'
      ctx.fillText(`STATUS: THERMAL TRACE`, cx + 42, cy - 4)
    }

    // 3. 边角战术标尺与光谱色阶条
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
    ctx.lineWidth = 2
    const pad = 20, len = 16
    ctx.strokeRect(pad, pad, len, 1); ctx.strokeRect(pad, pad, 1, len)
    ctx.strokeRect(w - pad - len, pad, len, 1); ctx.strokeRect(w - pad, pad, 1, len)
    ctx.strokeRect(pad, h - pad, len, 1); ctx.strokeRect(pad, h - pad - len, 1, len)
    ctx.strokeRect(w - pad - len, h - pad, len, 1); ctx.strokeRect(w - pad, h - pad - len, 1, len)

    // 右侧色彩温度渐变条
    const barW = 10, barH = 140, barX = w - 30, barY = h / 2 - 70
    const grad = ctx.createLinearGradient(0, barY, 0, barY + barH)
    grad.addColorStop(0, '#ffffff')
    grad.addColorStop(0.25, '#f59e0b')
    grad.addColorStop(0.55, '#dc2626')
    grad.addColorStop(0.8, '#7c3aed')
    grad.addColorStop(1, '#020617')
    ctx.fillStyle = grad
    ctx.fillRect(barX, barY, barW, barH)
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'
    ctx.strokeRect(barX, barY, barW, barH)
    ctx.fillStyle = '#ffffff'
    ctx.font = '9px monospace'
    ctx.fillText('+80°C', barX - 35, barY + 10)
    ctx.fillText('+20°C', barX - 35, barY + barH)

    ctx.restore()
  }

  start(): void {
    if (this.isRunning) return
    this.isRunning = true
    const loop = () => {
      if (!this.isRunning) return
      this.render()
      this.animFrameId = requestAnimationFrame(loop)
    }
    this.animFrameId = requestAnimationFrame(loop)
  }

  stop(): void {
    this.isRunning = false
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  resize(w: number, h: number): void {
    this.initBuffers(w, h)
  }

  destroy(): void {
    this.stop()
  }
}
