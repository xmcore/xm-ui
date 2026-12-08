/**
 * 幻境灵壁 - 顶级全息声波脉冲引擎 (Holographic Audio Pulse Engine)
 * 算法：全息3D空间透视网格 + 360°旋转雷达声波环 + 64段等离子律动均衡器 + 鼠标超声波干涉涟漪
 * 遵循规范：单文件 < 300 行、零 Emoji、60FPS 流畅
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
export class AudioHologramEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private time = 0
  private barsCount = 64
  private audioSpectrum: number[] = []

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.audioSpectrum = new Array(this.barsCount).fill(0.1)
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
        this.imgCtx.fillStyle = '#03081a'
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

  private updateSpectrum() {
    for (let i = 0; i < this.barsCount; i++) {
      const t = this.time * 4
      const wave = Math.sin(t + i * 0.22) * 0.4 + Math.cos(t * 1.5 - i * 0.35) * 0.35 + Math.sin(i * 0.1) * 0.25
      const target = Math.max(0.1, Math.min(1.0, Math.abs(wave)))
      this.audioSpectrum[i] += (target - this.audioSpectrum[i]) * 0.2
    }
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    this.time += 0.025
    this.updateSpectrum()

    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(imgCanvas, 0, 0, w, h)

    ctx.save()

    // 1. 全息青蓝空间光栅与色调氛围
    const holoGrad = ctx.createLinearGradient(0, 0, 0, h)
    holoGrad.addColorStop(0, 'rgba(6, 182, 212, 0.08)')
    holoGrad.addColorStop(0.5, 'rgba(59, 130, 246, 0.03)')
    holoGrad.addColorStop(1, 'rgba(14, 165, 233, 0.12)')
    ctx.fillStyle = holoGrad
    ctx.fillRect(0, 0, w, h)

    // 2. 频域 3D 光栅切片位移 (RGB Hologram Displacement)
    ctx.globalCompositeOperation = 'screen'
    const sliceCount = 28
    const sliceH = h / sliceCount
    for (let i = 0; i < sliceCount; i++) {
      const val = this.audioSpectrum[Math.floor((i / sliceCount) * this.barsCount)] || 0.2
      const shift = Math.sin(this.time * 3 + i * 0.5) * val * 22
      const sy = i * sliceH

      ctx.globalAlpha = 0.5 * val
      ctx.drawImage(imgCanvas, 0, sy, w, sliceH, shift, sy, w, sliceH)
      ctx.drawImage(imgCanvas, 0, sy, w, sliceH, -shift * 0.9, sy, w, sliceH)
    }

    // 3. 中央全息 360° 旋转声波雷达环 (Hologram Radar Ring)
    const cx = this.mouse.isHover ? this.mouse.x : w / 2
    const cy = this.mouse.isHover ? this.mouse.y : h / 2

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(this.time * 0.5)

    const ringRadius = 110
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.arc(0, 0, ringRadius, 0, Math.PI * 2)
    ctx.stroke()

    // 环形跳动脉冲频谱
    const ringSegments = 48
    for (let i = 0; i < ringSegments; i++) {
      const angle = (i / ringSegments) * Math.PI * 2
      const val = this.audioSpectrum[i % this.barsCount]
      const r1 = ringRadius + 2
      const r2 = ringRadius + 6 + val * 45

      const x1 = Math.cos(angle) * r1
      const y1 = Math.sin(angle) * r1
      const x2 = Math.cos(angle) * r2
      const y2 = Math.sin(angle) * r2

      ctx.strokeStyle = val > 0.6 ? '#38bdf8' : '#06b6d4'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(x1, y1)
      ctx.lineTo(x2, y2)
      ctx.stroke()
    }
    ctx.restore()

    // 4. 底部高精等离子柱状均衡器 (Plasma Equalizer Waveform)
    const barW = w / this.barsCount
    for (let i = 0; i < this.barsCount; i++) {
      const val = this.audioSpectrum[i]
      const barH = val * (h * 0.32)
      const bx = i * barW
      const by = h - barH

      const grad = ctx.createLinearGradient(bx, by, bx, h)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.2, '#38bdf8')
      grad.addColorStop(0.6, '#6366f1')
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)')

      ctx.fillStyle = grad
      ctx.fillRect(bx + 1.5, by, barW - 3, barH)

      // 顶部悬浮发光顶峰晶片
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(bx + 1.5, by - 4, barW - 3, 2.5)
    }

    // 5. 顶部战术频率 HUD 文本
    ctx.font = 'bold 12px monospace'
    ctx.fillStyle = '#38bdf8'
    ctx.fillText(`FREQ: 44.1 kHz · HARMONIC SYNC [${(this.audioSpectrum[10] * 96).toFixed(0)} dB]`, 36, 40)
    ctx.font = '10px monospace'
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.fillText(`CH 01-64 LIVE PULSE ARRAY`, 36, 56)

    ctx.restore()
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
    if (this.animFrameId) {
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
