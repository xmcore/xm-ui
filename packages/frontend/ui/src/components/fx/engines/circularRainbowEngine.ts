/**
 * 天堑飞霓与3D圆形彩虹物理特效引擎 (CircularRainbowEngine)
 * 实现 IEffectEngine 标准接口，装配 4 大特有零件 + 协同复用 StarSparklePart
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { IEffectEngine } from './effectTypes'
import {
  CircularRainbowConfig,
  DEFAULT_CIRCULAR_RAINBOW_CONFIG,
} from './circularRainbowTypes'
import { CircularRainbowRenderer } from './circularRainbowRenderer'
import { resolveImageDataUrl } from './imageResolver'

export class CircularRainbowEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private renderer: CircularRainbowRenderer
  private config: CircularRainbowConfig
  private bgImage: HTMLImageElement | null = null
  private animId: number | null = null
  private isRunning = false
  private isDestroyed = false
  private lastTime = 0
  private shockwave = 0

  // 绑定事件引用
  private boundMouseMove: (e: MouseEvent) => void
  private boundMouseDown: (e: MouseEvent) => void
  private boundTouchMove: (e: TouchEvent) => void

  constructor(canvas: HTMLCanvasElement, customConfig?: Partial<CircularRainbowConfig>) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { alpha: false }) || canvas.getContext('2d')!
    this.config = { ...DEFAULT_CIRCULAR_RAINBOW_CONFIG, ...(customConfig || {}) }
    this.renderer = new CircularRainbowRenderer(this.config)

    this.boundMouseMove = this.handleMouseMove.bind(this)
    this.boundMouseDown = this.handleMouseDown.bind(this)
    this.boundTouchMove = this.handleTouchMove.bind(this)

    this.bindEvents()
    this.start()
  }

  public async loadImage(url: string): Promise<void> {
    if (!url) return
    try {
      const resolved = await resolveImageDataUrl(url)
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => {
        this.bgImage = img
      }
      img.src = resolved
    } catch {
      // 优雅降级保持峡谷渐变底色
    }
  }

  public start(): void {
    if (this.isRunning || this.isDestroyed) return
    this.isRunning = true
    this.lastTime = performance.now()
    this.loop(this.lastTime)
  }

  public stop(): void {
    this.isRunning = false
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId)
      this.animId = null
    }
  }

  public resize(w: number, h: number): void {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
      this.renderer.mist.initParticles(w, h)
    }
  }

  public updateConfig(newConfig: Partial<CircularRainbowConfig>): void {
    this.config = { ...this.config, ...newConfig }
    this.renderer.updateConfig(newConfig)
  }

  public triggerShockwave(x?: number, y?: number): void {
    this.shockwave = 1.0
    const targetX = x ?? (this.canvas.width * 0.5)
    const targetY = y ?? (this.canvas.height * 0.55)
    this.renderer.triggerShockwave(targetX, targetY)
  }

  public setMousePosition(x: number, y: number, isDown?: boolean): void {
    const rx = x / (this.canvas.width || 1)
    const ry = y / (this.canvas.height || 1)
    this.renderer.setMousePosition(rx, ry)
    this.renderer.triggerMouseSweep(x, y)
    if (isDown) {
      this.triggerShockwave(x, y)
    }
  }

  public destroy(): void {
    this.stop()
    this.isDestroyed = true
    this.unbindEvents()
    this.bgImage = null
  }

  private loop = (now: number) => {
    if (!this.isRunning || this.isDestroyed) return
    const dt = Math.min((now - this.lastTime) / 1000, 0.05)
    this.lastTime = now

    if (this.shockwave > 0.001) {
      this.shockwave *= Math.max(0, 1 - dt * 2.5)
    } else {
      this.shockwave = 0
    }

    const w = this.canvas.width || 1280
    const h = this.canvas.height || 720

    this.renderer.update(dt, w, h, this.shockwave)
    this.renderer.render(this.ctx, w, h, this.bgImage, this.shockwave)

    this.animId = requestAnimationFrame(this.loop)
  }

  private handleMouseMove(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect()
    const rx = (e.clientX - rect.left) / (rect.width || 1)
    const ry = (e.clientY - rect.top) / (rect.height || 1)
    this.renderer.setMousePosition(rx, ry)
    this.renderer.triggerMouseSweep(e.clientX - rect.left, e.clientY - rect.top)
  }

  private handleMouseDown(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect()
    this.triggerShockwave(e.clientX - rect.left, e.clientY - rect.top)
  }

  private handleTouchMove(e: TouchEvent) {
    if (!e.touches[0]) return
    const rect = this.canvas.getBoundingClientRect()
    const rx = (e.touches[0].clientX - rect.left) / (rect.width || 1)
    const ry = (e.touches[0].clientY - rect.top) / (rect.height || 1)
    this.renderer.setMousePosition(rx, ry)
    this.renderer.triggerMouseSweep(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top)
  }

  private bindEvents() {
    this.canvas.addEventListener('mousemove', this.boundMouseMove)
    this.canvas.addEventListener('mousedown', this.boundMouseDown)
    this.canvas.addEventListener('touchmove', this.boundTouchMove, { passive: true })
  }

  private unbindEvents() {
    this.canvas.removeEventListener('mousemove', this.boundMouseMove)
    this.canvas.removeEventListener('mousedown', this.boundMouseDown)
    this.canvas.removeEventListener('touchmove', this.boundTouchMove)
  }
}
