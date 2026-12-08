/**
 * 幻境灵壁 - 幽夜繁花旗舰视效引擎 (Violet Bloom Engine - P0)
 * 算法：泊松分层花簇聚类 + 丁香五瓣缺口微结构 + 景深微光漫游 + 氛围感诗词排版
 * 视觉对齐：抖音 10w+ 爆款氛围感紫花海「知风 知雨 知人间 见喜 见忧 见离别」
 * 遵循规范：单文件 < 300 行死锁红线、零 Emoji
 */
import { IEffectEngine } from './effectTypes'
import { resolveImageDataUrl, loadImageSafe } from './imageResolver'

import { type VioletFlower, type FloatingPetal, generateVioletBlooms, drawSingleVioletFlower } from './violetBloomHelpers'

export class VioletBloomEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private flowers: VioletFlower[] = []
  private floatingPetals: FloatingPetal[] = []
  private animFrameId: number | null = null
  private isRunning = false
  private time = 0
  private mouse = { x: -999, y: -999, active: false }
  private imgEl: HTMLImageElement | null = null
  public showPoetry = true
  public poetryTitle = '知风 知雨 知人间'
  public poetrySub = '见喜 见忧 见离别'

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.bindEvents()
    this.generateBlooms()
  }

  async loadImage(url: string): Promise<void> {
    try {
      const resolved = await resolveImageDataUrl(url)
      const el = await loadImageSafe(resolved)
      if (el) this.imgEl = el
    } catch {}
    if (!this.isRunning) this.start()
  }

  private generateBlooms() {
    const data = generateVioletBlooms(this.w, this.h)
    this.flowers = data.flowers; this.floatingPetals = data.floatingPetals
  }

  private bindEvents() {
    const updateCoord = (clientX: number, clientY: number) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = Math.round((clientX - r.left) * (this.w / r.width))
      this.mouse.y = Math.round((clientY - r.top) * (this.h / r.height))
      this.mouse.active = true
    }
    const onMove = (e: MouseEvent) => updateCoord(e.clientX, e.clientY)
    const onTouch = (e: TouchEvent) => { if (e.touches[0]) updateCoord(e.touches[0].clientX, e.touches[0].clientY) }
    const onLeave = () => { this.mouse.active = false }

    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.canvas.addEventListener('touchstart', onTouch, { passive: true })
    this.canvas.addEventListener('touchmove', onTouch, { passive: true })
    this.canvas.addEventListener('touchend', onLeave)
  }

  private drawSingleFlower(f: VioletFlower) { drawSingleVioletFlower(this.ctx, f) }

  private render() {
    const { ctx, w, h, flowers, time, imgEl, mouse, floatingPetals } = this
    ctx.clearRect(0, 0, w, h)

    // 1. 底图或暗夜紫雾渐变背景
    if (imgEl && imgEl.naturalWidth > 0) {
      const scale = Math.max(w / imgEl.naturalWidth, h / imgEl.naturalHeight)
      const dw = imgEl.naturalWidth * scale
      const dh = imgEl.naturalHeight * scale
      ctx.drawImage(imgEl, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh)
      ctx.fillStyle = 'rgba(8, 4, 16, 0.45)'
      ctx.fillRect(0, 0, w, h)
    } else {
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, 50, w * 0.5, h * 0.5, Math.max(w, h) * 0.8)
      bgGrad.addColorStop(0, '#1c0a35')
      bgGrad.addColorStop(0.5, '#0d041a')
      bgGrad.addColorStop(1, '#05010a')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)
    }

    // 2. 指尖微光与巡航漫游光斑
    const lightX = mouse.active ? mouse.x : w * (0.5 + Math.sin(time * 0.012) * 0.35)
    const lightY = mouse.active ? mouse.y : h * (0.45 + Math.cos(time * 0.015) * 0.3)
    const glow = ctx.createRadialGradient(lightX, lightY, 20, lightX, lightY, 320)
    glow.addColorStop(0, 'rgba(232, 121, 249, 0.22)')
    glow.addColorStop(0.5, 'rgba(168, 85, 247, 0.08)')
    glow.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, w, h)

    // 3. 花簇渲染与弹簧力场
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i]
      f.rotation += Math.sin(time * f.swaySpeed + f.swayPhase) * 0.003

      if (mouse.active) {
        const dx = f.x - mouse.x
        const dy = f.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 160 && dist > 0) {
          const force = (1 - dist / 160) * 6
          f.vx += (dx / dist) * force
          f.vy += (dy / dist) * force
        }
      }

      f.vx += (f.baseX - f.x) * 0.06
      f.vy += (f.baseY - f.y) * 0.06
      f.vx *= 0.82
      f.vy *= 0.82
      f.x += f.vx
      f.y += f.vy

      this.drawSingleFlower(f)
    }

    // 4. 浮光花瓣飘拂
    for (let p = 0; p < floatingPetals.length; p++) {
      const pt = floatingPetals[p]
      pt.x += pt.vx + Math.sin(time * 0.02 + p) * 0.5
      pt.y += pt.vy
      pt.rotation += pt.rotSpeed
      if (pt.y > h + 20) { pt.y = -20; pt.x = Math.random() * w }

      ctx.save()
      ctx.translate(pt.x, pt.y)
      ctx.rotate(pt.rotation)
      ctx.globalAlpha = pt.opacity
      ctx.fillStyle = pt.color
      ctx.beginPath()
      ctx.ellipse(0, 0, 8 * pt.scale, 4 * pt.scale, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // 5. 氛围诗词排版
    if (this.showPoetry && (this.poetryTitle || this.poetrySub)) {
      ctx.save()
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const cx = w * 0.5, cy = h * 0.78
      ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'
      ctx.beginPath()
      ctx.roundRect(cx - 160, cy - 36, 320, 72, 16)
      ctx.fill()

      ctx.font = '600 17px "PingFang SC", "Noto Sans SC", sans-serif'
      ctx.fillStyle = '#fdf4ff'
      ctx.shadowColor = 'rgba(192, 132, 252, 0.8)'
      ctx.shadowBlur = 8
      ctx.fillText(this.poetryTitle, cx, cy - 10)

      ctx.font = '400 13px "PingFang SC", "Noto Sans SC", sans-serif'
      ctx.fillStyle = '#e9d5ff'
      ctx.shadowBlur = 4
      ctx.fillText(this.poetrySub, cx, cy + 14)
      ctx.restore()
    }
  }

  public start() {
    if (this.isRunning) return
    this.isRunning = true
    const loop = () => {
      if (!this.isRunning) return
      this.time++
      this.render()
      this.animFrameId = requestAnimationFrame(loop)
    }
    this.animFrameId = requestAnimationFrame(loop)
  }

  public stop() {
    this.isRunning = false
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  public resize(w: number, h: number) {
    if (w <= 0 || h <= 0) return
    this.w = w
    this.h = h
    this.canvas.width = w
    this.canvas.height = h
    this.generateBlooms()
  }

  public destroy() {
    this.stop()
    this.flowers = []
    this.floatingPetals = []
    this.imgEl = null
  }
}
