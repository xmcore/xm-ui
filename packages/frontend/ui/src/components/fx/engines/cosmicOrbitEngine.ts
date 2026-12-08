/**
 * 星际轨道与全息星环物理特效引擎 (CosmicOrbitEngine)
 * 支持 DPR 高清渲染、主题切换、倍速暂停与天体节点命中检测
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { IEffectEngine } from './effectTypes'
import {
  CosmicOrbitConfig,
  DEFAULT_COSMIC_ORBIT_CONFIG,
} from './cosmicOrbitTypes'
import { CosmicOrbitRenderer } from './cosmicOrbitRenderer'
import type { CosmicThemeMode } from '../parts/cosmicOrbit/orbitChromaFieldPart'
import type { CelestialBodyScreenPos, OrbitNodeInput } from '../parts/cosmicOrbit/starSparklePart'
import { resolveImageDataUrl, loadImageSafe } from './imageResolver'

export class CosmicOrbitEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private renderer: CosmicOrbitRenderer
  private config: CosmicOrbitConfig
  private animId: number | null = null
  private isRunning = false
  private isDestroyed = false
  private paused = false
  private lastTime = 0
  private shockwave = 0
  private bgImage: HTMLImageElement | null = null
  private logicalW = 320
  private logicalH = 240
  private dpr = 1

  private boundMouseMove: (e: MouseEvent) => void
  private boundMouseDown: (e: MouseEvent) => void
  private boundTouchMove: (e: TouchEvent) => void

  constructor(canvas: HTMLCanvasElement, customConfig?: Partial<CosmicOrbitConfig>) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.config = { ...DEFAULT_COSMIC_ORBIT_CONFIG, ...(customConfig || {}) }
    this.renderer = new CosmicOrbitRenderer(this.config)

    this.boundMouseMove = this.handleMouseMove.bind(this)
    this.boundMouseDown = this.handleMouseDown.bind(this)
    this.boundTouchMove = this.handleTouchMove.bind(this)

    this.bindEvents()
    this.start()
  }

  public setTheme(theme: CosmicThemeMode): void {
    this.renderer.setTheme(theme)
  }

  public setNodes(nodes?: OrbitNodeInput[]): void {
    this.renderer.sparkle.setNodes(nodes)
  }

  public setPaused(paused: boolean): void {
    this.paused = paused
  }

  public setSpeed(multiplier: number): void {
    this.config = {
      ...this.config,
      orbitRing: { ...this.config.orbitRing, speedMultiplier: multiplier },
    }
    this.renderer.updateConfig({ orbitRing: this.config.orbitRing })
  }

  public hitTestBody(relX: number, relY: number): CelestialBodyScreenPos | null {
    const bodies = this.renderer.getBodies()
    for (const b of bodies) {
      const dx = relX - b.x
      const dy = relY - b.y
      const hitR = Math.max(14, b.radius + 8)
      if (dx * dx + dy * dy <= hitR * hitR) return b
    }
    return null
  }

  public async loadImage(url: string): Promise<void> {
    try {
      const resolved = await resolveImageDataUrl(url)
      const img = await loadImageSafe(resolved)
      if (img) {
        this.bgImage = img
        this.renderer.setBackgroundImage(img, this.logicalW, this.logicalH)
      }
    } catch (err) {
      console.warn('[CosmicOrbit] 加载底图失败:', err)
    }
    this.triggerShockwave()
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
    const nextW = Math.max(120, Math.round(w))
    const nextH = Math.max(120, Math.round(h))
    const dpr = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1
    if (this.logicalW === nextW && this.logicalH === nextH && this.dpr === dpr) return

    this.logicalW = nextW
    this.logicalH = nextH
    this.dpr = dpr
    this.canvas.width = Math.round(nextW * dpr)
    this.canvas.height = Math.round(nextH * dpr)
    if (this.bgImage) {
      this.renderer.setBackgroundImage(this.bgImage, nextW, nextH)
    }
  }

  public updateConfig(newConfig: Partial<CosmicOrbitConfig>): void {
    this.config = { ...this.config, ...newConfig }
    this.renderer.updateConfig(newConfig)
  }

  public triggerShockwave(): void {
    this.shockwave = this.config.clickShockwavePower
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
      this.shockwave *= Math.max(0, 1 - dt * 2.8)
    } else {
      this.shockwave = 0
    }

    if (!this.paused) {
      this.renderer.update(dt, this.shockwave)
    }

    this.ctx.save()
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    this.renderer.render(this.ctx, this.logicalW, this.logicalH, this.shockwave)
    this.ctx.restore()

    this.animId = requestAnimationFrame(this.loop)
  }

  private handleMouseMove(e: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const relX = (e.clientX - rect.left) / rect.width
    const relY = (e.clientY - rect.top) / rect.height
    this.renderer.setMouseParallax(relX, relY)
  }

  private handleTouchMove(e: TouchEvent): void {
    if (e.touches.length === 0) return
    const touch = e.touches[0]
    const rect = this.canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return
    const relX = (touch.clientX - rect.left) / rect.width
    const relY = (touch.clientY - rect.top) / rect.height
    this.renderer.setMouseParallax(relX, relY)
  }

  private handleMouseDown(_e: MouseEvent): void {
    this.triggerShockwave()
  }

  private bindEvents(): void {
    this.canvas.addEventListener('mousemove', this.boundMouseMove, { passive: true })
    this.canvas.addEventListener('mousedown', this.boundMouseDown)
    this.canvas.addEventListener('touchmove', this.boundTouchMove, { passive: true })
  }

  private unbindEvents(): void {
    this.canvas.removeEventListener('mousemove', this.boundMouseMove)
    this.canvas.removeEventListener('mousedown', this.boundMouseDown)
    this.canvas.removeEventListener('touchmove', this.boundTouchMove)
  }
}
