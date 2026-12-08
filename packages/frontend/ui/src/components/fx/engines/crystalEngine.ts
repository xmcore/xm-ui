/**
 * 幻境灵壁 - 棱镜晶格特效引擎 (Voronoi Crystal Facets - P1)
 * 算法：Delaunay / Voronoi 晶体分割 + 矩阵光折射 + 彩虹霓虹边缘
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface CrystalFacet {
  cx: number
  cy: number
  originX: number
  originY: number
  points: [number, number][]
  phase: number
  speed: number
  hueOffset: number
}

export class CrystalEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private facets: CrystalFacet[] = []
  private animFrameId: number | null = null
  private isRunning = false
  private time = 0
  private mouse = { x: -999, y: -999 }
  private imgEl: HTMLImageElement | null = null

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.bindEvents()
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    await new Promise<void>((resolve) => {
      const img = new Image()
      if (!resolved.startsWith('data:') && !resolved.startsWith('blob:') && !resolved.startsWith('/')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => {
        this.imgEl = img
        this.generateFacets()
        resolve()
      }
      img.onerror = () => {
        this.generateFacets()
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private generateFacets() {
    const { w, h } = this
    this.facets = []
    const cols = Math.max(6, Math.floor(w / 90))
    const rows = Math.max(4, Math.floor(h / 90))
    const cellW = w / cols
    const cellH = h / rows

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = (c + 0.5) * cellW + (Math.random() - 0.5) * cellW * 0.4
        const cy = (r + 0.5) * cellH + (Math.random() - 0.5) * cellH * 0.4

        // 生成不规则 5~7 边形棱面
        const sides = Math.floor(Math.random() * 3) + 5
        const rad = Math.min(cellW, cellH) * 0.75
        const pts: [number, number][] = []

        for (let s = 0; s < sides; s++) {
          const angle = (s / sides) * Math.PI * 2 + (Math.random() - 0.5) * 0.3
          const dist = rad * (0.65 + Math.random() * 0.4)
          pts.push([Math.cos(angle) * dist, Math.sin(angle) * dist])
        }

        this.facets.push({
          cx,
          cy,
          originX: cx,
          originY: cy,
          points: pts,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.02,
          hueOffset: Math.random() * 360,
        })
      }
    }
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = Math.round((e.clientX - r.left) * (this.w / r.width))
      this.mouse.y = Math.round((e.clientY - r.top) * (this.h / r.height))
    }
    this.canvas.addEventListener('mousemove', onMove)
  }

  private render() {
    const { ctx, w, h, facets, time, imgEl, mouse } = this
    ctx.clearRect(0, 0, w, h)

    // 底图微暗作为基底
    if (imgEl) {
      ctx.globalAlpha = 0.35
      ctx.drawImage(imgEl, 0, 0, w, h)
      ctx.globalAlpha = 1.0
    } else {
      ctx.fillStyle = '#090d16'
      ctx.fillRect(0, 0, w, h)
    }

    for (let i = 0; i < facets.length; i++) {
      const f = facets[i]
      const t = time * f.speed + f.phase
      const floatOffset = Math.sin(t) * 6
      const rot = Math.cos(t * 0.8) * 0.08

      const dx = f.cx - mouse.x
      const dy = f.cy - mouse.y
      const dist = Math.hypot(dx, dy)
      const mouseForce = dist < 220 ? (1 - dist / 220) * 12 : 0

      const drawX = f.originX + (dist < 220 ? (dx / dist) * mouseForce : 0)
      const drawY = f.originY + floatOffset + (dist < 220 ? (dy / dist) * mouseForce : 0)

      ctx.save()
      ctx.translate(drawX, drawY)
      ctx.rotate(rot)

      // 晶面裁剪路径
      ctx.beginPath()
      ctx.moveTo(f.points[0][0], f.points[0][1])
      for (let p = 1; p < f.points.length; p++) {
        ctx.lineTo(f.points[p][0], f.points[p][1])
      }
      ctx.closePath()

      // 渲染折射图像
      ctx.save()
      ctx.clip()
      if (imgEl) {
        // 轻微折射错位
        const refrX = Math.sin(t) * 12
        const refrY = Math.cos(t) * 12
        ctx.drawImage(imgEl, -drawX + refrX, -drawY + refrY, w, h)
      } else {
        ctx.fillStyle = '#1e293b'
        ctx.fill()
      }
      // 晶格表面高光
      ctx.fillStyle = `rgba(255, 255, 255, ${0.08 + Math.sin(t) * 0.06})`
      ctx.fill()
      ctx.restore()

      // 霓虹色散描边
      const hue = (f.hueOffset + time * 0.4) % 360
      ctx.strokeStyle = `hsla(${hue}, 85%, 65%, 0.75)`
      ctx.lineWidth = 1.5
      ctx.stroke()

      ctx.restore()
    }

    this.time++
  }

  private loop = () => {
    if (!this.isRunning) return
    this.render()
    this.animFrameId = requestAnimationFrame(this.loop)
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    this.loop()
  }

  stop() {
    this.isRunning = false
    if (this.animFrameId) cancelAnimationFrame(this.animFrameId)
  }

  resize(w: number, h: number) {
    this.w = w
    this.h = h
    this.canvas.width = w
    this.canvas.height = h
    this.generateFacets()
  }

  destroy() {
    this.stop()
    this.facets = []
    this.imgEl = null
  }
}
