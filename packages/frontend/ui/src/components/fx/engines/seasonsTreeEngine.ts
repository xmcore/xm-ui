/**
 * 幻境灵壁 - 四季之树旗舰视效引擎 (Four Seasons Tree Engine - P0)
 * 算法：四维节气分屏渲染 + 空间连续古树骨架 + 季节微气候粒子模拟 + 鼠标节气巡航力场
 * 遵循规范：单文件 < 300 行死锁红线、零 Emoji
 */
import { IEffectEngine } from './effectTypes'
import { SeasonalParticle, SeasonKey, SEASONS_CONFIG } from './seasonsTreeTypes'
import {
  drawSeasonPanelsBackground,
  drawSeasonCanopies,
  drawTraversingTreeTrunk,
  drawSeasonalParticles,
} from './seasonsTreeRenderer'

export class SeasonsTreeEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private particles: SeasonalParticle[] = []
  private animFrameId: number | null = null
  private isRunning = false
  private time = 0
  private mouse = { x: -999, y: -999, active: false }
  private hoveredSeason: SeasonKey | null = null
  private pulseY = -100

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.bindEvents()
    this.initParticles()
  }

  async loadImage(_url: string): Promise<void> {
    // 四季之树具备独立完整的高维艺术图层，底图平滑融合
    if (!this.isRunning) this.start()
  }

  private initParticles() {
    const { w, h } = this
    this.particles = []
    const seasons: SeasonKey[] = ['summer', 'spring', 'autumn', 'winter']

    for (let s = 0; s < seasons.length; s++) {
      const seasonKey = seasons[s]
      const count = 22
      for (let i = 0; i < count; i++) {
        const py = (s / 4) * h + Math.random() * (h * 0.25)
        this.particles.push({
          x: Math.random() * w,
          y: py,
          vx: (Math.random() - 0.5) * 1.2,
          vy: 0.4 + Math.random() * 0.8,
          rotation: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.04,
          scale: 0.6 + Math.random() * 0.6,
          opacity: 0.4 + Math.random() * 0.5,
          season: seasonKey,
        })
      }
    }
  }

  private bindEvents() {
    const updateCoord = (clientX: number, clientY: number) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = Math.round((clientX - r.left) * (this.w / r.width))
      this.mouse.y = Math.round((clientY - r.top) * (this.h / r.height))
      this.mouse.active = true

      // 检测当前处于哪一个季节象限
      const ratio = this.mouse.y / this.h
      if (ratio < 0.25) this.hoveredSeason = 'summer'
      else if (ratio < 0.5) this.hoveredSeason = 'spring'
      else if (ratio < 0.75) this.hoveredSeason = 'autumn'
      else this.hoveredSeason = 'winter'
    }

    const onMove = (e: MouseEvent) => updateCoord(e.clientX, e.clientY)
    const onTouch = (e: TouchEvent) => {
      if (e.touches[0]) updateCoord(e.touches[0].clientX, e.touches[0].clientY)
    }
    const onLeave = () => {
      this.mouse.active = false
      this.hoveredSeason = null
    }

    const triggerLifePulse = () => {
      this.pulseY = this.h
    }

    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.canvas.addEventListener('mousedown', triggerLifePulse)
    this.canvas.addEventListener('touchstart', (e) => {
      if (e.touches[0]) {
        updateCoord(e.touches[0].clientX, e.touches[0].clientY)
        triggerLifePulse()
      }
    }, { passive: true })
    this.canvas.addEventListener('touchmove', onTouch, { passive: true })
    this.canvas.addEventListener('touchend', onLeave)
  }

  private update() {
    const { w, h, particles, mouse } = this
    this.time++

    // 生命脉冲自下而上流淌
    if (this.pulseY > -50) {
      this.pulseY -= 14
    }

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]
      let speedFactor = 1.0

      // 若鼠标在该季节象限徘徊，粒子加速飞旋
      if (mouse.active && this.hoveredSeason === p.season) {
        const dx = p.x - mouse.x
        const dy = p.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 180) {
          speedFactor = 2.2
          p.vx += (dx / (dist + 1)) * 0.4
          p.vy += (dy / (dist + 1)) * 0.4
        }
      }

      p.x += (p.vx + Math.sin(this.time * 0.02 + i) * 0.4) * speedFactor
      p.y += p.vy * speedFactor
      p.rotation += p.rotSpeed

      // 象限内循环流动
      const seasonIndex = SEASONS_CONFIG.findIndex((c) => c.key === p.season)
      const topY = (seasonIndex / 4) * h
      const botY = ((seasonIndex + 1) / 4) * h

      if (p.y > botY) {
        p.y = topY
        p.x = Math.random() * w
      }
    }
  }

  private render() {
    const { ctx, w, h, time, hoveredSeason, pulseY, particles } = this
    ctx.clearRect(0, 0, w, h)

    // 1. 四联画视窗背景
    drawSeasonPanelsBackground(ctx, w, h, hoveredSeason)

    // 2. 贯穿四联画的古木主干
    drawTraversingTreeTrunk(ctx, w, h, pulseY)

    // 3. 各象限四季树冠
    drawSeasonCanopies(ctx, w, h, time)

    // 4. 四季天气专属粒子
    drawSeasonalParticles(ctx, particles)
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
    this.initParticles()
  }

  public destroy() {
    this.stop()
    this.particles = []
  }
}
