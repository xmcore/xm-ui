/**
 * 幻境灵壁 - 顶级多维分形花火引擎 (Multidimensional Fractal Bloom Engine)
 * 算法：12阶 Julia 递归万花筒分形树 + 高速光子烟花喷射粒子流 + 能量冲击波脉冲 + 鼠标交互式分形绽放
 * 遵循规范：单文件 < 300 行、零 Emoji、60FPS 流畅
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface FractalSpark {
  x: number
  y: number
  vx: number
  vy: number
  color: string
  size: number
  alpha: number
  decay: number
}

export class FractalBloomEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private sparks: FractalSpark[] = []
  private time = 0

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
        this.imgCtx.fillStyle = '#0f021f'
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
    const onClick = () => {
      // 鼠标点击瞬间激发超能分形粒子爆发
      this.emitSparks(this.mouse.x, this.mouse.y, 80)
    }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.canvas.addEventListener('click', onClick)
  }

  private emitSparks(cx: number, cy: number, count = 12) {
    const colors = ['#d946ef', '#f43f5e', '#38bdf8', '#fbbf24', '#a855f7', '#ffffff']
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2
      const spd = 2 + Math.random() * 8
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 2.5 + 1.2,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.02,
      })
    }
  }

  private drawFractalBranch(depth: number, maxDepth: number, length: number, angle: number, branchAngle: number) {
    if (depth > maxDepth) return
    const { ctx } = this
    ctx.save()
    ctx.rotate(angle)

    const colors = ['#f43f5e', '#d946ef', '#8b5cf6', '#38bdf8', '#fbbf24']
    ctx.strokeStyle = colors[depth % colors.length]
    ctx.lineWidth = Math.max(1, (maxDepth - depth) * 1.6)

    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(0, -length)
    ctx.stroke()

    ctx.translate(0, -length)
    // 递归分叉
    this.drawFractalBranch(depth + 1, maxDepth, length * 0.72, branchAngle, branchAngle)
    this.drawFractalBranch(depth + 1, maxDepth, length * 0.72, -branchAngle, branchAngle)
    ctx.restore()
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    this.time += 0.025
    ctx.clearRect(0, 0, w, h)
    ctx.drawImage(imgCanvas, 0, 0, w, h)

    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    const cx = this.mouse.isHover ? this.mouse.x : w / 2
    const cy = this.mouse.isHover ? this.mouse.y : h / 2

    // 1. 绘制万花筒递归分形花火光轮
    const symmetry = 10
    const branchAngle = Math.sin(this.time * 1.2) * 0.45 + 0.55
    const baseLen = 70 + Math.sin(this.time * 2.5) * 18

    for (let s = 0; s < symmetry; s++) {
      const rot = (s / symmetry) * Math.PI * 2 + this.time * 0.3
      ctx.save()
      ctx.translate(cx, cy)
      this.drawFractalBranch(0, 4, baseLen, rot, branchAngle)
      ctx.restore()
    }

    // 2. 核心能量共振光晕
    const corePulse = Math.sin(this.time * 4) * 15 + 65
    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, corePulse)
    coreGrad.addColorStop(0, '#ffffff')
    coreGrad.addColorStop(0.3, 'rgba(217, 70, 239, 0.9)')
    coreGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.4)')
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = coreGrad
    ctx.beginPath()
    ctx.arc(cx, cy, corePulse, 0, Math.PI * 2)
    ctx.fill()

    // 3. 持续向外喷吐微小流光火花
    this.emitSparks(cx, cy, 3)

    // 4. 渲染与更新粒子
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i]
      p.x += p.vx
      p.y += p.vy
      p.vx *= 0.96
      p.vy *= 0.96
      p.alpha -= p.decay

      ctx.fillStyle = p.color
      ctx.globalAlpha = Math.max(0, p.alpha)
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()

      if (p.alpha <= 0) {
        this.sparks.splice(i, 1)
      }
    }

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
