/**
 * @file ChronoDialEngine.ts
 * @description 时空星盘 (Chrono-Dial) 60FPS 极坐标光刃精密剪辑底层调度引擎
 * 严格遵循单文件 ≤ 300 行死锁红线与大厂组件化无冗余标准
 */

import { type ChronoDialOptions, type DialParticle, type PhotonPulse, timeToDialAngle, dialAngleToTime, DIAL_RADIUS_RATIO } from './ChronoDialTypes'
import { drawCelestialStardust, drawPrecisionDialGauge } from './ChronoDialBackground'
import {
  drawDualRailPlasmaArc,
  drawVernierCaliper,
  drawLaserPlayhead,
  drawKeyframePulsars,
  drawCuttingProgressArc,
} from './ChronoDialRenderers'

export class ChronoDialEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private opts: Required<ChronoDialOptions>
  private particles: DialParticle[] = []
  private pulses: PhotonPulse[] = []
  private animId = 0
  private destroyed = false
  private activeHandle: 'start' | 'end' | 'range' | null = null
  private hoverHandle: 'start' | 'end' | 'range' | null = null
  private burstRadius = 0
  private hoverKf: number | null = null
  private dragRangeSpan = 0
  private dragRangeOffset = 0
  private cachedCenterX = 0
  private cachedCenterY = 0
  private pendingNotify: [number, number] | null = null
  private notifyRafId = 0

  constructor(canvas: HTMLCanvasElement, options?: ChronoDialOptions) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('ChronoDial requires 2d context')
    this.ctx = ctx

    this.opts = {
      duration: options?.duration ?? 60, startSec: options?.startSec ?? 0, endSec: options?.endSec ?? 60,
      currentTime: options?.currentTime ?? 0, keyframes: options?.keyframes ?? [], mode: options?.mode ?? 'idle',
      cutProgress: options?.cutProgress ?? 0, primaryColor: options?.primaryColor ?? '#2563eb', accentColor: options?.accentColor ?? '#ec4899',
      startColor: options?.startColor ?? '#10b981', endColor: options?.endColor ?? '#f43f5e', interactive: options?.interactive ?? true,
      onRangeChange: options?.onRangeChange ?? (() => {}), onSeek: options?.onSeek ?? (() => {}),
      onHoverKeyframe: options?.onHoverKeyframe ?? (() => {}), onSnapStart: options?.onSnapStart ?? (() => {}), onSnapEnd: options?.onSnapEnd ?? (() => {}), onTogglePlay: options?.onTogglePlay ?? (() => {}),
      onDragStateChange: options?.onDragStateChange ?? (() => {}),
    }

    this.initEntities()
    this.bindEvents()
    this.startLoop()
  }

  public setOptions(options: Partial<ChronoDialOptions>) {
    Object.assign(this.opts, options)
    if (options.mode === 'completed') this.burstRadius = 1
  }

  public handleResize() {
    const w = this.canvas.clientWidth || this.canvas.offsetWidth, h = this.canvas.clientHeight || this.canvas.offsetHeight
    if (w === 0 || h === 0) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2), tw = Math.max(Math.round(w * dpr), 100), th = Math.max(Math.round(h * dpr), 100)
    if (this.canvas.width !== tw || this.canvas.height !== th) {
      this.canvas.width = tw; this.canvas.height = th; this.ctx.setTransform(1, 0, 0, 1, 0, 0); this.ctx.scale(dpr, dpr)
    }
  }

  private initEntities() {
    const colors = [this.opts.primaryColor, this.opts.accentColor, this.opts.startColor, '#60a5fa']
    this.particles = Array.from({ length: 120 }, () => ({
      angle: Math.random() * Math.PI * 2, radius: 110 + Math.random() * 140,
      speed: (0.003 + Math.random() * 0.007) * (Math.random() > 0.5 ? 1 : -1),
      size: 1 + Math.random() * 2, alpha: 0.2 + Math.random() * 0.55,
      color: colors[Math.floor(Math.random() * colors.length)],
      tilt: (Math.random() - 0.5) * 0.6, z: Math.random() * 2 - 1,
    }))
    this.pulses = [
      { progress: 0.1, speed: 0.006, size: 3.5, alpha: 0.9 }, { progress: 0.35, speed: 0.008, size: 2.8, alpha: 0.75 },
      { progress: 0.6, speed: 0.007, size: 3.2, alpha: 0.85 }, { progress: 0.85, speed: 0.005, size: 2.5, alpha: 0.65 },
    ]
  }

  private bindEvents() {
    const onPointerDown = (e: PointerEvent) => {
      if (!this.opts.interactive) return
      const rect = this.canvas.getBoundingClientRect()
      this.cachedCenterX = rect.left + rect.width / 2
      this.cachedCenterY = rect.top + rect.height / 2
      const x = e.clientX - this.cachedCenterX, y = e.clientY - this.cachedCenterY
      const r = Math.min(rect.width, rect.height) * DIAL_RADIUS_RATIO
      const sAngle = timeToDialAngle(this.opts.startSec, this.opts.duration)
      const eAngle = timeToDialAngle(this.opts.endSec, this.opts.duration)
      const distS = Math.hypot(Math.cos(sAngle) * r - x, Math.sin(sAngle) * r - y)
      const distE = Math.hypot(Math.cos(eAngle) * r - x, Math.sin(eAngle) * r - y)

      if (distS <= 38 && distE <= 38) this.activeHandle = x > 0 ? 'end' : 'start'
      else if (distS <= 38) this.activeHandle = 'start'
      else if (distE <= 38) this.activeHandle = 'end'
      else if (Math.abs(Math.hypot(x, y) - r) <= 34) {
        const t = dialAngleToTime(Math.atan2(y, x), this.opts.duration)
        const isRange = this.opts.startSec <= this.opts.endSec
          ? (t >= this.opts.startSec && t <= this.opts.endSec)
          : (t >= this.opts.startSec || t <= this.opts.endSec)
        if (isRange) {
          const dur = this.opts.duration
          this.activeHandle = 'range'
          this.dragRangeSpan = (this.opts.endSec - this.opts.startSec + dur) % dur
          this.dragRangeOffset = (t - this.opts.startSec + dur) % dur
        } else {
          this.opts.onSeek(t)
          const sA = timeToDialAngle(this.opts.startSec, this.opts.duration)
          const eA = timeToDialAngle(this.opts.endSec, this.opts.duration)
          const curA = Math.atan2(y, x)
          let diffS = Math.abs(curA - sA); if (diffS > Math.PI) diffS = Math.PI * 2 - diffS
          let diffE = Math.abs(curA - eA); if (diffE > Math.PI) diffE = Math.PI * 2 - diffE
          this.activeHandle = diffS < diffE ? 'start' : 'end'
          this.updateTimeFromPos(x, y)
        }
      } else if (Math.hypot(x, y) < r - 25) {
        this.opts.onSeek(dialAngleToTime(Math.atan2(y, x), this.opts.duration))
      }
      if (this.activeHandle) {
        this.canvas.style.cursor = 'grabbing'
        this.opts.onDragStateChange?.(true)
        try { this.canvas.setPointerCapture(e.pointerId) } catch {}
        window.addEventListener('pointermove', onGlobalPointerMove, { passive: false })
        window.addEventListener('pointerup', onGlobalPointerUp)
        window.addEventListener('pointercancel', onGlobalPointerUp)
      }
    }

    const onGlobalPointerMove = (me: PointerEvent) => {
      if (!this.activeHandle) return
      me.preventDefault()
      const x = me.clientX - this.cachedCenterX
      const y = me.clientY - this.cachedCenterY

      if (this.activeHandle === 'range') {
        const dur = this.opts.duration
        const currentT = dialAngleToTime(Math.atan2(y, x), dur)
        let newStart = (currentT - this.dragRangeOffset + dur) % dur
        let newEnd = (newStart + this.dragRangeSpan) % dur
        this.opts.startSec = newStart
        this.opts.endSec = newEnd
        this.scheduleRangeNotify(newStart, newEnd)
      } else {
        this.updateTimeFromPos(x, y)
      }
    }

    const onGlobalPointerUp = () => {
      this.flushRangeNotify()
      this.activeHandle = null
      this.canvas.style.cursor = 'default'
      this.opts.onDragStateChange?.(false)
      window.removeEventListener('pointermove', onGlobalPointerMove)
      window.removeEventListener('pointerup', onGlobalPointerUp)
      window.removeEventListener('pointercancel', onGlobalPointerUp)
    }

    const onPointerMove = (e: PointerEvent) => {
      if (this.activeHandle) return
      const rect = this.canvas.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2
      const y = e.clientY - rect.top - rect.height / 2
      const r = Math.min(rect.width, rect.height) * DIAL_RADIUS_RATIO

      const sA = timeToDialAngle(this.opts.startSec, this.opts.duration), eA = timeToDialAngle(this.opts.endSec, this.opts.duration)
      const dS = Math.hypot(Math.cos(sA) * r - x, Math.sin(sA) * r - y), dE = Math.hypot(Math.cos(eA) * r - x, Math.sin(eA) * r - y)
      const isNearTrack = Math.abs(Math.hypot(x, y) - r) <= 34, t = isNearTrack ? dialAngleToTime(Math.atan2(y, x), this.opts.duration) : -1
      const isOverRange = isNearTrack && (this.opts.startSec <= this.opts.endSec ? (t >= this.opts.startSec && t <= this.opts.endSec) : (t >= this.opts.startSec || t <= this.opts.endSec))
      this.hoverHandle = dS <= 34 ? 'start' : dE <= 34 ? 'end' : isOverRange ? 'range' : null
      this.canvas.style.cursor = this.hoverHandle === 'range' ? 'grab' : this.hoverHandle ? 'grab' : isNearTrack ? 'pointer' : 'default'
      this.checkKeyframeHover(x, y, r)
    }

    const onDblClick = (e: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect()
      const x = e.clientX - rect.left - rect.width / 2, y = e.clientY - rect.top - rect.height / 2
      const r = Math.min(rect.width, rect.height) * DIAL_RADIUS_RATIO
      if (Math.abs(Math.hypot(x, y) - r) <= 44) {
        const t = dialAngleToTime(Math.atan2(y, x), this.opts.duration)
        const isRange = this.opts.startSec <= this.opts.endSec ? (t >= this.opts.startSec && t <= this.opts.endSec) : (t >= this.opts.startSec || t <= this.opts.endSec)
        if (isRange) this.opts.onTogglePlay()
      }
    }

    this.canvas.addEventListener('dblclick', onDblClick)
    ;['pointerdown', 'pointermove', 'pointerup', 'pointercancel'].forEach(evt => {
      this.canvas.addEventListener(evt, evt === 'pointerdown' ? onPointerDown : evt === 'pointermove' ? onPointerMove : onGlobalPointerUp)
    })
  }

  private updateTimeFromPos(x: number, y: number) {
    const rawTime = dialAngleToTime(Math.atan2(y, x), this.opts.duration)
    let target = rawTime
    const dur = this.opts.duration

    if (this.opts.keyframes.length > 0) {
      const match = this.opts.keyframes.find(kf => Math.abs(kf - target) <= 0.5)
      if (match !== undefined) {
        target = match
        this.hoverKf = match
        this.opts.onHoverKeyframe(match)
      }
    }

    const minGap = 0.15
    if (this.activeHandle === 'start') {
      let diff = Math.abs(target - this.opts.endSec) % dur
      if (diff > dur / 2) diff = dur - diff
      if (diff < minGap) return
      this.opts.startSec = target
      this.scheduleRangeNotify(target, this.opts.endSec)
    } else if (this.activeHandle === 'end') {
      let diff = Math.abs(target - this.opts.startSec) % dur
      if (diff > dur / 2) diff = dur - diff
      if (diff < minGap) return
      this.opts.endSec = target
      this.scheduleRangeNotify(this.opts.startSec, target)
    }
  }

  private scheduleRangeNotify(s: number, e: number) {
    this.pendingNotify = [s, e]
    if (this.notifyRafId) return
    this.notifyRafId = requestAnimationFrame(() => {
      this.notifyRafId = 0
      if (this.pendingNotify) {
        const [st, ed] = this.pendingNotify; this.pendingNotify = null
        this.opts.onRangeChange(st, ed)
      }
    })
  }

  private flushRangeNotify() {
    if (this.notifyRafId) { cancelAnimationFrame(this.notifyRafId); this.notifyRafId = 0 }
    if (this.pendingNotify) {
      const [st, ed] = this.pendingNotify; this.pendingNotify = null
      this.opts.onRangeChange(st, ed)
    }
  }

  private checkKeyframeHover(x: number, y: number, r: number) {
    let nearest: number | null = null
    for (const kf of this.opts.keyframes) {
      const a = timeToDialAngle(kf, this.opts.duration)
      if (Math.hypot(Math.cos(a) * (r + 14) - x, Math.sin(a) * (r + 14) - y) < 18) { nearest = kf; break }
    }
    if (nearest !== this.hoverKf) { this.hoverKf = nearest; this.opts.onHoverKeyframe(nearest) }
  }

  private startLoop() {
    const render = () => { if (this.destroyed) return; this.draw(); this.animId = requestAnimationFrame(render) }
    this.animId = requestAnimationFrame(render)
  }

  private draw() {
    const w = this.canvas.clientWidth || this.canvas.offsetWidth, h = this.canvas.clientHeight || this.canvas.offsetHeight
    if (w === 0 || h === 0) return
    const ctx = this.ctx; ctx.clearRect(0, 0, w, h)
    const cx = w / 2, cy = h / 2, radius = Math.min(w, h) * DIAL_RADIUS_RATIO
    const sAngle = timeToDialAngle(this.opts.startSec, this.opts.duration), eAngle = timeToDialAngle(this.opts.endSec, this.opts.duration)
    const isCutting = this.opts.mode === 'cutting'

    drawCelestialStardust(ctx, cx, cy, this.particles, isCutting)
    drawPrecisionDialGauge(ctx, cx, cy, radius, this.opts.duration, this.opts.primaryColor)
    drawDualRailPlasmaArc(ctx, cx, cy, radius, sAngle, eAngle, this.opts.primaryColor, this.pulses)
    if (this.opts.cutProgress > 0) drawCuttingProgressArc(ctx, cx, cy, radius, sAngle, eAngle, this.opts.cutProgress, this.opts.primaryColor, this.opts.accentColor)
    drawKeyframePulsars(ctx, cx, cy, radius, this.opts.keyframes, this.opts.duration, this.hoverKf)
    if (this.opts.currentTime >= 0) drawLaserPlayhead(ctx, cx, cy, radius, timeToDialAngle(this.opts.currentTime, this.opts.duration))
    drawVernierCaliper(ctx, cx, cy, radius, sAngle, 'start', this.opts.startColor, this.hoverHandle === 'start' || this.activeHandle === 'start')
    drawVernierCaliper(ctx, cx, cy, radius, eAngle, 'end', this.opts.endColor, this.hoverHandle === 'end' || this.activeHandle === 'end')

    if (this.burstRadius > 0) {
      this.burstRadius += 3.5
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, radius + this.burstRadius, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(37,99,235,${Math.max(0, 1 - this.burstRadius / 150)})`; ctx.lineWidth = 2.5
      ctx.stroke(); ctx.restore()
      if (this.burstRadius > 150) this.burstRadius = 0
    }
  }

  public isDragging(): boolean { return this.activeHandle !== null }
  public destroy() {
    this.destroyed = true; cancelAnimationFrame(this.animId)
    if (this.notifyRafId) cancelAnimationFrame(this.notifyRafId)
  }
}
