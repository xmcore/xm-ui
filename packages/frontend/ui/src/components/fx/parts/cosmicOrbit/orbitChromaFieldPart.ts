/**
 * 星际轨道零件: 底图色谱萃取与纯净星图氛围底 (OrbitChromaFieldPart)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  OrbitChromaPalette,
  LuminanceAnchor,
  CosmicOrbitConfig,
  RgbColor,
} from '../../engines/cosmicOrbitTypes'

export type CosmicThemeMode = 'light' | 'cosmos'

const LIGHT_PALETTE: OrbitChromaPalette = {
  primary: { r: 37, g: 99, b: 235 },      // 澄澈星海蓝
  highlight: { r: 14, g: 165, b: 233 },   // 天青高光
  accent: { r: 99, g: 102, b: 241 },      // 优雅靛紫
  ambient: { r: 59, g: 130, b: 246 },     // 柔和天蓝
  deepSpace: { r: 248, g: 250, b: 252 },  // 纯净浅银白底
}

const COSMOS_PALETTE: OrbitChromaPalette = {
  primary: { r: 56, g: 189, b: 248 },     // 天青
  highlight: { r: 250, g: 204, b: 21 },   // 暖金
  accent: { r: 167, g: 139, b: 250 },     // 星云紫
  ambient: { r: 14, g: 165, b: 233 },     // 深海蓝
  deepSpace: { r: 11, g: 17, b: 32 },     // 深邃星夜
}

interface AmbientDust {
  x: number
  y: number
  r: number
  alpha: number
  phase: number
  speed: number
}

export class OrbitChromaFieldPart {
  private palette: OrbitChromaPalette = { ...LIGHT_PALETTE }
  private anchor: LuminanceAnchor = { normX: 0.5, normY: 0.5, luminance: 0.8 }
  private imgData: ImageData | null = null
  private offscreenCanvas: HTMLCanvasElement | null = null
  private offscreenCtx: CanvasRenderingContext2D | null = null
  private theme: CosmicThemeMode = 'light'
  private dust: AmbientDust[] = []
  private time = 0

  constructor(private config: CosmicOrbitConfig) {
    this.initDust()
  }

  private initDust() {
    this.dust = Array.from({ length: 36 }, (_, i) => ({
      x: ((i * 73 + 19) % 100) / 100,
      y: ((i * 41 + 37) % 100) / 100,
      r: 0.8 + (i % 3) * 0.55,
      alpha: 0.18 + (i % 4) * 0.1,
      phase: i * 0.8,
      speed: 0.6 + (i % 5) * 0.22,
    }))
  }

  public setConfig(cfg: CosmicOrbitConfig) {
    this.config = cfg
  }

  public setTheme(theme: CosmicThemeMode) {
    this.theme = theme
    if (!this.imgData) {
      this.palette = theme === 'light' ? { ...LIGHT_PALETTE } : { ...COSMOS_PALETTE }
    }
  }

  public getTheme(): CosmicThemeMode {
    return this.theme
  }

  public getPalette(): OrbitChromaPalette {
    return this.palette
  }

  public getAnchor(): LuminanceAnchor {
    return this.anchor
  }

  public analyzeImage(img: HTMLImageElement, width: number, height: number) {
    if (!img || img.naturalWidth <= 0 || width <= 0 || height <= 0) return
    if (!this.offscreenCanvas) {
      this.offscreenCanvas = document.createElement('canvas')
    }
    const sampleW = Math.min(240, width)
    const sampleH = Math.min(180, height)
    this.offscreenCanvas.width = sampleW
    this.offscreenCanvas.height = sampleH
    this.offscreenCtx = this.offscreenCanvas.getContext('2d', { willReadFrequently: true })
    if (!this.offscreenCtx) return

    this.offscreenCtx.drawImage(img, 0, 0, sampleW, sampleH)
    try {
      this.imgData = this.offscreenCtx.getImageData(0, 0, sampleW, sampleH)
      this.extractPaletteAndAnchor(this.imgData, sampleW, sampleH)
    } catch {
      this.imgData = null
    }
  }

  public sampleColor(normX: number, normY: number): RgbColor {
    if (!this.imgData || !this.offscreenCanvas) return this.palette.primary
    const w = this.offscreenCanvas.width
    const h = this.offscreenCanvas.height
    const px = Math.max(0, Math.min(w - 1, Math.floor(normX * w)))
    const py = Math.max(0, Math.min(h - 1, Math.floor(normY * h)))
    const idx = (py * w + px) * 4
    return {
      r: this.imgData.data[idx],
      g: this.imgData.data[idx + 1],
      b: this.imgData.data[idx + 2],
    }
  }

  private extractPaletteAndAnchor(imgData: ImageData, w: number, h: number) {
    const data = imgData.data
    let maxLum = -1
    let bestX = w * 0.5
    let bestY = h * 0.5
    let totalR = 0, totalG = 0, totalB = 0, count = 0

    for (let y = 0; y < h; y += 4) {
      for (let x = 0; x < w; x += 4) {
        const idx = (y * w + x) * 4
        const r = data[idx], g = data[idx + 1], b = data[idx + 2]
        const lum = 0.299 * r + 0.587 * g + 0.114 * b
        totalR += r; totalG += g; totalB += b; count++
        if (lum > maxLum) { maxLum = lum; bestX = x; bestY = y }
      }
    }

    if (count > 0) {
      const avgR = Math.round(totalR / count)
      const avgG = Math.round(totalG / count)
      const avgB = Math.round(totalB / count)
      this.palette = {
        primary: { r: Math.min(255, avgR + 36), g: Math.min(255, avgG + 48), b: Math.min(255, avgB + 64) },
        highlight: { r: 253, g: 224, b: 118 },
        accent: { r: Math.min(255, avgB + 50), g: Math.min(255, avgR + 30), b: 245 },
        ambient: { r: avgR, g: avgG, b: avgB },
        deepSpace: { r: 11, g: 17, b: 32 },
      }
      this.anchor = { normX: bestX / w, normY: bestY / h, luminance: maxLum / 255 }
    }
  }

  public renderBackground(
    ctx: CanvasRenderingContext2D,
    bgImage: HTMLImageElement | null,
    width: number,
    height: number
  ) {
    if (bgImage && bgImage.naturalWidth > 0) {
      const imgRatio = bgImage.naturalWidth / bgImage.naturalHeight
      const viewRatio = width / height
      let dw = width, dh = height, dx = 0, dy = 0
      if (viewRatio > imgRatio) {
        dh = width / imgRatio; dy = (height - dh) * 0.5
      } else {
        dw = height * imgRatio; dx = (width - dw) * 0.5
      }
      ctx.drawImage(bgImage, dx, dy, dw, dh)
      ctx.fillStyle = 'rgba(11, 17, 32, 0.35)'
      ctx.fillRect(0, 0, width, height)
      return
    }

    if (this.theme === 'light') {
      // 纯净浅色星图微光底：左上冷白 -> 中心淡靛光晕 -> 边缘浅雾灰
      const bg = ctx.createLinearGradient(0, 0, width, height)
      bg.addColorStop(0, '#f8fafc')
      bg.addColorStop(0.55, '#f1f5f9')
      bg.addColorStop(1, '#eef2ff')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)

      const halo = ctx.createRadialGradient(
        width * 0.5, height * 0.5, 0,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.55
      )
      halo.addColorStop(0, 'rgba(219, 234, 254, 0.55)')
      halo.addColorStop(0.5, 'rgba(224, 231, 255, 0.22)')
      halo.addColorStop(1, 'rgba(248, 250, 252, 0)')
      ctx.fillStyle = halo
      ctx.fillRect(0, 0, width, height)
    } else {
      const bg = ctx.createRadialGradient(
        width * 0.5, height * 0.45, 0,
        width * 0.5, height * 0.5, Math.max(width, height) * 0.72
      )
      bg.addColorStop(0, '#131d36')
      bg.addColorStop(0.55, '#0b1120')
      bg.addColorStop(1, '#060a14')
      ctx.fillStyle = bg
      ctx.fillRect(0, 0, width, height)
    }
  }

  public updateAndRenderUpdraft(
    ctx: CanvasRenderingContext2D,
    dt: number,
    width: number,
    height: number,
    _centerX: number,
    _centerY: number
  ) {
    this.time += dt
    const p = this.palette.primary
    const isLight = this.theme === 'light'
    ctx.save()
    for (const d of this.dust) {
      const twinkle = 0.45 + 0.55 * Math.sin(this.time * d.speed + d.phase)
      const alpha = d.alpha * twinkle * (isLight ? 0.65 : 0.9)
      ctx.fillStyle = isLight
        ? `rgba(${p.r}, ${p.g}, ${p.b}, ${alpha})`
        : `rgba(224, 242, 254, ${alpha})`
      ctx.beginPath()
      ctx.arc(d.x * width, d.y * height, d.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
  }
}
