/**
 * 幻境灵壁 - 顶级量子故障与赛博时空撕裂引擎 (Quantum Glitch & Dimension Fracture)
 * 算法：RGB 3 通道时空色散 + 鼠标高能光刀物理切片 + 量子退相干 HUD 诊断 + 赛博电离火花
 * 遵循规范：单文件 < 300 行、零 Emoji、60FPS 极清流畅
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface GlitchSlice {
  y: number
  h: number
  offset: number
  color: string
  life: number
}

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
}

export class QuantumGlitchEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false, speed: 0 }
  private lastMouse = { x: -999, y: -999 }
  private time = 0
  private slices: GlitchSlice[] = []
  private sparks: Spark[] = []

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
        this.imgCtx.fillStyle = '#050b14'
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
      const nx = (e.clientX - r.left) * (this.w / r.width)
      const ny = (e.clientY - r.top) * (this.h / r.height)
      const dist = Math.sqrt((nx - this.lastMouse.x) ** 2 + (ny - this.lastMouse.y) ** 2)
      this.mouse.speed = dist
      this.mouse.x = nx
      this.mouse.y = ny
      this.mouse.isHover = true
      this.lastMouse = { x: nx, y: ny }

      // 鼠标移动产生高能撕裂切片与电离火花
      if (dist > 5) {
        this.slices.push({
          y: ny - 15 + Math.random() * 30,
          h: 6 + Math.random() * 24,
          offset: (Math.random() - 0.5) * Math.min(120, dist * 4),
          color: Math.random() < 0.5 ? '#ef4444' : '#06b6d4',
          life: 1.0,
        })
        for (let i = 0; i < 3; i++) {
          this.sparks.push({
            x: nx,
            y: ny,
            vx: (Math.random() - 0.5) * 8,
            vy: (Math.random() - 0.5) * 8,
            life: 1.0,
            color: Math.random() < 0.5 ? '#38bdf8' : '#f43f5e',
          })
        }
      }
    }
    const onLeave = () => { this.mouse.isHover = false }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    this.time += 0.04
    ctx.clearRect(0, 0, w, h)

    // 1. 周期性量子故障爆发判定 (Quantum Burst Pulse)
    const isBurst = Math.sin(this.time * 2.5) > 0.82 || Math.random() < 0.04
    const rgbShift = isBurst ? (Math.random() - 0.5) * 28 : (Math.random() - 0.5) * 6

    // 2. RGB 3 通道时空色散合成
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    // 红色通道错位
    ctx.globalAlpha = 0.95
    ctx.drawImage(imgCanvas, rgbShift, 0, w, h)
    ctx.fillStyle = 'rgba(239, 68, 68, 0.25)'
    ctx.fillRect(0, 0, w, h)

    // 青色/蓝色通道反向错位
    ctx.globalAlpha = 0.95
    ctx.drawImage(imgCanvas, -rgbShift * 1.2, 0, w, h)
    ctx.fillStyle = 'rgba(6, 182, 212, 0.25)'
    ctx.fillRect(0, 0, w, h)

    // 原色基底混合
    ctx.globalAlpha = 0.85
    ctx.drawImage(imgCanvas, 0, (Math.random() - 0.5) * 2, w, h)
    ctx.restore()

    // 3. 随机生成环境量子切片
    if (Math.random() < 0.35) {
      this.slices.push({
        y: Math.random() * h,
        h: 4 + Math.random() * 20,
        offset: (Math.random() - 0.5) * (isBurst ? 80 : 30),
        color: Math.random() < 0.5 ? '#f43f5e' : '#38bdf8',
        life: 1.0,
      })
    }

    // 4. 渲染并更新高能光刀物理切片
    for (let i = this.slices.length - 1; i >= 0; i--) {
      const sl = this.slices[i]
      sl.life -= 0.06
      if (sl.life <= 0) {
        this.slices.splice(i, 1)
        continue
      }
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, sl.y, w, sl.h)
      ctx.clip()

      ctx.drawImage(imgCanvas, sl.offset, 0, w, h)

      ctx.fillStyle = sl.color
      ctx.globalAlpha = sl.life * 0.35
      ctx.fillRect(0, sl.y, w, sl.h)

      // 切片高亮边线
      ctx.fillStyle = '#ffffff'
      ctx.globalAlpha = sl.life * 0.8
      ctx.fillRect(0, sl.y, w, 1.5)
      ctx.restore()
    }

    // 5. 电离火花粒子渲染
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i]
      sp.x += sp.vx
      sp.y += sp.vy
      sp.life -= 0.04
      if (sp.life <= 0) {
        this.sparks.splice(i, 1)
        continue
      }
      ctx.fillStyle = sp.color
      ctx.globalAlpha = sp.life
      ctx.fillRect(sp.x, sp.y, 2.5, 2.5)
    }

    // 6. 赛博故障诊断 HUD (Quantum Diagnostics HUD)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)'
    ctx.fillRect(20, 20, 260, 60)
    ctx.strokeStyle = isBurst ? '#ef4444' : '#06b6d4'
    ctx.lineWidth = 1.5
    ctx.strokeRect(20, 20, 260, 60)

    ctx.fillStyle = isBurst ? '#ef4444' : '#38bdf8'
    ctx.font = 'bold 10px monospace'
    ctx.fillText('QUANTUM DECOHERENCE WARNING', 30, 36)

    ctx.fillStyle = '#94a3b8'
    ctx.font = '9px monospace'
    ctx.fillText(`ENTROPY: ${(Math.sin(this.time) * 20 + 78).toFixed(1)}% // ERR_SLICE: ${this.slices.length}`, 30, 52)
    ctx.fillText(`PHASE_LOCK: ${isBurst ? 'BROKEN (RESTORE)' : 'SYNC_OK'}`, 30, 68)

    // 右上角心电式故障波形
    ctx.strokeStyle = isBurst ? '#f43f5e' : '#10b981'
    ctx.lineWidth = 1.2
    ctx.beginPath()
    const startX = w - 160
    for (let x = 0; x < 130; x += 4) {
      const py = 35 + Math.sin(this.time * 6 + x * 0.1) * (isBurst ? 16 : 5) + (Math.random() - 0.5) * (isBurst ? 8 : 2)
      if (x === 0) ctx.moveTo(startX + x, py)
      else ctx.lineTo(startX + x, py)
    }
    ctx.stroke()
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
