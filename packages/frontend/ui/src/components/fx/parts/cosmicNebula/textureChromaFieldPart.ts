/**
 * 星云深空 - 原子零件 1: 底图纹理与色彩场零件 (Texture Chroma Field Part)
 * 职责：
 * 1. 深度采样分析底图的色谱矩阵与高光热区
 * 2. 绘制高清等比铺满的底图与深空暗场融合渐变
 * 3. 驱动依附于底图纹理梯度的微光星尘流 (Texture Stardust)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  NebulaChromaPalette,
  LuminanceHotspot,
  TextureDustParticle,
  RgbColor,
  CosmicNebulaConfig,
} from '../../engines/cosmicNebulaTypes'

const DEFAULT_PALETTE: NebulaChromaPalette = {
  primary: { r: 99, g: 102, b: 241 },     // 星空靛蓝
  secondary: { r: 168, g: 85, b: 247 },   // 宇宙幽紫
  highlight: { r: 244, g: 114, b: 182 },  // 恒星耀粉
  deepSpace: { r: 6, g: 8, b: 16 },       // 深空虚空
  accent: { r: 56, g: 189, b: 248 },      // 电离青蓝
}

export class TextureChromaFieldPart {
  private palette: NebulaChromaPalette = { ...DEFAULT_PALETTE }
  private hotspots: LuminanceHotspot[] = []
  private dusts: TextureDustParticle[] = []
  private imgData: ImageData | null = null
  private hasImage = false

  constructor(private config: CosmicNebulaConfig) {}

  public setConfig(cfg: Partial<CosmicNebulaConfig>) {
    this.config = { ...this.config, ...cfg }
  }

  public getPalette(): NebulaChromaPalette {
    return this.palette
  }

  public getHotspots(): LuminanceHotspot[] {
    return this.hotspots
  }

  public analyzeAndApplyImage(
    imgCanvas: HTMLCanvasElement,
    imgCtx: CanvasRenderingContext2D,
    w: number,
    h: number
  ) {
    if (w <= 0 || h <= 0) return
    this.hasImage = true
    try {
      this.imgData = imgCtx.getImageData(0, 0, w, h)
      this.extractPaletteAndHotspots(this.imgData, w, h)
    } catch {
      this.imgData = null
      this.palette = { ...DEFAULT_PALETTE }
      this.hotspots = [
        { normX: 0.5, normY: 0.45, luminance: 0.8 },
        { normX: 0.3, normY: 0.6, luminance: 0.6 },
        { normX: 0.7, normY: 0.4, luminance: 0.7 },
      ]
    }
    this.initDustParticles(w, h)
  }

  public sampleColor(x: number, y: number, w: number, h: number): RgbColor {
    if (!this.imgData || w <= 0 || h <= 0) return this.palette.primary
    const px = Math.max(0, Math.min(w - 1, Math.floor(x)))
    const py = Math.max(0, Math.min(h - 1, Math.floor(y)))
    const idx = (py * w + px) * 4
    return {
      r: this.imgData.data[idx],
      g: this.imgData.data[idx + 1],
      b: this.imgData.data[idx + 2],
    }
  }

  private extractPaletteAndHotspots(imgData: ImageData, w: number, h: number) {
    const data = imgData.data
    const stepX = Math.max(1, Math.floor(w / 32))
    const stepY = Math.max(1, Math.floor(h / 24))
    let totalR = 0, totalG = 0, totalB = 0, count = 0
    let maxLum = 0
    const candidateSpots: Array<{ normX: number; normY: number; lum: number; r: number; g: number; b: number }> = []

    for (let y = 0; y < h; y += stepY) {
      for (let x = 0; x < w; x += stepX) {
        const i = (y * w + x) * 4
        const r = data[i], g = data[i + 1], b = data[i + 2]
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
        totalR += r; totalG += g; totalB += b; count++
        if (lum > maxLum) maxLum = lum
        if (lum > 0.45) {
          candidateSpots.push({ normX: x / w, normY: y / h, lum, r, g, b })
        }
      }
    }

    if (count > 0) {
      const avgR = Math.round(totalR / count)
      const avgG = Math.round(totalG / count)
      const avgB = Math.round(totalB / count)
      this.palette.primary = { r: avgR, g: avgG, b: avgB }
      // 增强对比产生暗空底色与高光色
      this.palette.deepSpace = {
        r: Math.max(4, Math.round(avgR * 0.15)),
        g: Math.max(6, Math.round(avgG * 0.15)),
        b: Math.max(12, Math.round(avgB * 0.2)),
      }
    }

    // 挑选 Top 3 互不重叠的高光热区作为星云核心
    candidateSpots.sort((a, b) => b.lum - a.lum)
    const filteredSpots: LuminanceHotspot[] = []
    for (const spot of candidateSpots) {
      const isFarEnough = filteredSpots.every((s) => {
        const dx = s.normX - spot.normX
        const dy = s.normY - spot.normY
        return Math.sqrt(dx * dx + dy * dy) > 0.22
      })
      if (isFarEnough) {
        filteredSpots.push({ normX: spot.normX, normY: spot.normY, luminance: spot.lum })
        if (filteredSpots.length === 1) {
          this.palette.highlight = { r: spot.r, g: spot.g, b: spot.b }
        } else if (filteredSpots.length === 2) {
          this.palette.accent = { r: spot.r, g: spot.g, b: spot.b }
        } else if (filteredSpots.length === 3) {
          this.palette.secondary = { r: spot.r, g: spot.g, b: spot.b }
        }
      }
      if (filteredSpots.length >= 4) break
    }
    this.hotspots = filteredSpots.length > 0 ? filteredSpots : [
      { normX: 0.5, normY: 0.45, luminance: 0.8 },
      { normX: 0.3, normY: 0.6, luminance: 0.6 },
    ]
  }

  private initDustParticles(w: number, h: number) {
    this.dusts = []
    const count = this.config.dustCount
    for (let i = 0; i < count; i++) {
      const x = Math.random() * w
      const y = Math.random() * h
      const col = this.sampleColor(x, y, w, h)
      const baseAlpha = 0.25 + Math.random() * 0.45
      this.dusts.push({
        x,
        y,
        z: (Math.random() - 0.5) * 400,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: col.r,
        g: col.g,
        b: col.b,
        alpha: baseAlpha,
        baseAlpha,
        size: Math.random() * 2.2 + 0.6,
        life: Math.floor(Math.random() * 120),
        maxLife: 80 + Math.floor(Math.random() * 80),
      })
    }
  }

  public renderBackground(
    ctx: CanvasRenderingContext2D,
    imgCanvas: HTMLCanvasElement | null,
    w: number,
    h: number
  ) {
    ctx.save()
    if (this.hasImage && imgCanvas) {
      // 1. 底图全景居中完整呈现 (保持原始色调细节)
      ctx.drawImage(imgCanvas, 0, 0, w, h)

      // 2. 覆盖与壁纸深空暗色融合的柔和氛围晕影 (保留中心壁纸高清细节，向四角自然融入宇宙暗夜)
      const depth = this.config.vignetteDepth
      const bgGrad = ctx.createRadialGradient(
        w * 0.5, h * 0.45, Math.min(w, h) * 0.25,
        w * 0.5, h * 0.5, Math.max(w, h) * 0.75
      )
      const { r, g, b } = this.palette.deepSpace
      bgGrad.addColorStop(0, 'rgba(0, 0, 0, 0)')
      bgGrad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, ${depth * 0.5})`)
      bgGrad.addColorStop(1, `rgba(${r}, ${g}, ${b}, ${depth * 0.95})`)
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)
    } else {
      // 无底图时使用深邃星空渐变
      const { r, g, b } = this.palette.deepSpace
      const plainGrad = ctx.createLinearGradient(0, 0, 0, h)
      plainGrad.addColorStop(0, `rgb(${r}, ${g}, ${b})`)
      plainGrad.addColorStop(1, '#05070e')
      ctx.fillStyle = plainGrad
      ctx.fillRect(0, 0, w, h)
    }
    ctx.restore()
  }

  public updateAndRenderDust(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    yaw: number,
    pitch: number
  ) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const speed = this.config.stardustDriftSpeed

    for (let i = 0; i < this.dusts.length; i++) {
      const d = this.dusts[i]
      d.life++
      if (d.life >= d.maxLife) {
        d.x = Math.random() * w
        d.y = Math.random() * h
        d.z = (Math.random() - 0.5) * 400
        const col = this.sampleColor(d.x, d.y, w, h)
        d.r = col.r; d.g = col.g; d.b = col.b
        d.life = 0
        d.maxLife = 80 + Math.floor(Math.random() * 80)
      }

      // 随时间流动的微向量场漂移
      const noiseAngle = Math.sin(d.x * 0.003 + time * 0.4) + Math.cos(d.y * 0.003 + time * 0.3)
      d.x += (Math.cos(noiseAngle) * 0.5 + d.vx) * speed
      d.y += (Math.sin(noiseAngle) * 0.5 + d.vy) * speed

      if (d.x < 0) d.x = w
      if (d.x > w) d.x = 0
      if (d.y < 0) d.y = h
      if (d.y > h) d.y = 0

      // 3D 视差微偏移
      const projX = d.x + yaw * d.z * 0.15
      const projY = d.y + pitch * d.z * 0.15

      // 渐现渐隐呼吸透明度
      const lifeRatio = d.life / d.maxLife
      const alpha = Math.sin(lifeRatio * Math.PI) * d.baseAlpha

      // 实时微调颜色（靠近底图局部）
      const col = this.sampleColor(d.x, d.y, w, h)
      d.r = Math.round(d.r * 0.95 + col.r * 0.05)
      d.g = Math.round(d.g * 0.95 + col.g * 0.05)
      d.b = Math.round(d.b * 0.95 + col.b * 0.05)

      // 绘制星尘微粒光点
      ctx.fillStyle = `rgba(${d.r}, ${d.g}, ${d.b}, ${alpha})`
      ctx.beginPath()
      ctx.arc(projX, projY, d.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}
