/**
 * 幻境灵壁 - 步履星穹旗舰视效引擎 (Step into the Skies / Astral Strides Engine)
 * 算法：浩瀚深空星海粒子拓扑 + 步履踏星足迹涟漪 + 动态星座织网 + 随机流星雨 + 超新星震荡
 * 遵循规范：单文件 < 300 行死锁红线、零 Emoji
 */
import { IEffectEngine } from './effectTypes'
import { resolveImageDataUrl, loadImageSafe } from './imageResolver'
import {
  CosmicStar,
  StepRipple,
  StardustParticle,
  ShootingStar,
  StepSkyConfig,
  Point2D,
} from './stepSkyTypes'
import { createInitialStars, buildStepFootprint, createShootingStar } from './stepSkyHelpers'
import {
  drawCosmicBackground,
  drawConstellations,
  drawStars,
  drawShootingStars,
  drawStepRipples,
  drawStardust,
} from './stepSkyRenderer'

export class StepSkyEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private stars: CosmicStar[] = []
  private ripples: StepRipple[] = []
  private stardust: StardustParticle[] = []
  private meteors: ShootingStar[] = []
  private bgImage: HTMLImageElement | null = null
  private animFrameId: number | null = null
  private isRunning = false
  private time = 0
  private mouse: Point2D = { x: -999, y: -999 }
  private lastStepPos: Point2D = { x: -999, y: -999 }
  private stepDistanceAccumulator = 0
  private meteorTimer = 0

  constructor(canvas: HTMLCanvasElement, config?: StepSkyConfig) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.initStars(config?.starCount || 220)
    this.bindEvents()
  }

  private initStars(count: number) { this.stars = createInitialStars(count, this.w, this.h) }

  async loadImage(url: string): Promise<void> {
    try {
      const resolved = await resolveImageDataUrl(url)
      const el = await loadImageSafe(resolved)
      if (el) this.bgImage = el
    } catch {}
    if (!this.isRunning) this.start()
  }

  public updateConfig(config: Partial<StepSkyConfig>): void {
    if (config.photos && config.photos[0]) {
      this.loadImage(config.photos[0]).catch(() => {})
    }
  }

  public async setPhotos(urls: string[]): Promise<void> {
    if (urls[0]) {
      await this.loadImage(urls[0])
    }
  }

  private spawnStepFootprint(x: number, y: number, isHeavy = false) {
    const { ripple, dust } = buildStepFootprint(x, y, isHeavy)
    this.ripples.push(ripple)
    this.stardust.push(...dust)
  }

  private spawnMeteor() { this.meteors.push(createShootingStar(this.w)) }

  private bindEvents() {
    const handleMove = (clientX: number, clientY: number) => {
      const r = this.canvas.getBoundingClientRect()
      const nx = Math.round((clientX - r.left) * (this.w / r.width))
      const ny = Math.round((clientY - r.top) * (this.h / r.height))
      this.mouse.x = nx
      this.mouse.y = ny

      if (this.lastStepPos.x < 0) {
        this.lastStepPos = { x: nx, y: ny }
        this.spawnStepFootprint(nx, ny)
        return
      }

      const dist = Math.hypot(nx - this.lastStepPos.x, ny - this.lastStepPos.y)
      this.stepDistanceAccumulator += dist

      // 每移动 38px 踏出一步星辰足迹
      if (this.stepDistanceAccumulator >= 38) {
        this.spawnStepFootprint(nx, ny)
        this.lastStepPos = { x: nx, y: ny }
        this.stepDistanceAccumulator = 0
      }
    }

    this.canvas.addEventListener('mousemove', (e) => handleMove(e.clientX, e.clientY))
    this.canvas.addEventListener('mouseleave', () => {
      this.mouse = { x: -999, y: -999 }
      this.lastStepPos = { x: -999, y: -999 }
    })
    this.canvas.addEventListener('mousedown', (e) => {
      const r = this.canvas.getBoundingClientRect()
      const nx = Math.round((e.clientX - r.left) * (this.w / r.width))
      const ny = Math.round((e.clientY - r.top) * (this.h / r.height))
      this.spawnStepFootprint(nx, ny, true) // 重踏超新星
    })
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches[0]) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY)
        const r = this.canvas.getBoundingClientRect()
        const nx = Math.round((e.touches[0].clientX - r.left) * (this.w / r.width))
        const ny = Math.round((e.touches[0].clientY - r.top) * (this.h / r.height))
        this.spawnStepFootprint(nx, ny, true)
      }
    }, { passive: true })
    this.canvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) handleMove(e.touches[0].clientX, e.touches[0].clientY)
    }, { passive: true })
  }

  private update() {
    this.time++

    // 1. 星辰呼吸与鼠标引力偏转
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i]
      s.alpha = s.baseAlpha + Math.sin(this.time * s.twinkleSpeed + i) * 0.35
      if (s.alpha < 0.05) s.alpha = 0.05

      // 鼠标引力微靠拢
      if (this.mouse.x > 0) {
        const dx = this.mouse.x - s.originX
        const dy = this.mouse.y - s.originY
        const d = Math.hypot(dx, dy)
        if (d < 160 && d > 1) {
          const pull = (1 - d / 160) * 12 * s.z
          s.x = s.originX + (dx / d) * pull
          s.y = s.originY + (dy / d) * pull
        } else {
          s.x += (s.originX - s.x) * 0.1
          s.y += (s.originY - s.y) * 0.1
        }
      }
    }

    // 2. 步履星环扩散
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i]
      r.radius += 2.4
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius)
      if (r.radius >= r.maxRadius || r.alpha <= 0.01) {
        this.ripples.splice(i, 1)
      }
    }

    // 3. 星尘漂移与消散
    for (let i = this.stardust.length - 1; i >= 0; i--) {
      const d = this.stardust[i]
      d.x += d.vx
      d.y += d.vy
      d.vx *= 0.98
      d.vy *= 0.98
      d.life++
      d.alpha = Math.max(0, 1 - d.life / d.maxLife)
      if (d.life >= d.maxLife || d.alpha <= 0.01) {
        this.stardust.splice(i, 1)
      }
    }

    // 4. 流星周期性刷新
    this.meteorTimer++
    if (this.meteorTimer >= 140) {
      this.meteorTimer = 0
      this.spawnMeteor()
    }
    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i]
      m.x += m.vx
      m.y += m.vy
      m.life++
      m.alpha = Math.max(0, 1 - m.life / m.maxLife)
      if (m.life >= m.maxLife || m.x > this.w || m.y > this.h) {
        this.meteors.splice(i, 1)
      }
    }
  }

  private render() {
    const { ctx, w, h } = this
    ctx.clearRect(0, 0, w, h)

    // 1. 底图与深空微光
    drawCosmicBackground(ctx, w, h, this.bgImage, this.mouse)

    // 2. 星座连线织网
    if (this.mouse.x > 0) {
      drawConstellations(ctx, this.stars, this.mouse, 75)
    }

    // 3. 星海与耀斑
    drawStars(ctx, this.stars)

    // 4. 深空划过流星
    drawShootingStars(ctx, this.meteors)

    // 5. 步履足迹涟漪
    drawStepRipples(ctx, this.ripples)

    // 6. 踏星喷涌星尘
    drawStardust(ctx, this.stardust)
  }

  public start() {
    if (this.isRunning) return
    this.isRunning = true
    const loop = () => {
      if (!this.isRunning) return
      this.update()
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
    this.initStars(this.stars.length || 220)
  }

  public destroy() {
    this.stop()
    this.stars = []
    this.ripples = []
    this.stardust = []
    this.meteors = []
    this.bgImage = null
  }
}
