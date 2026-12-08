/**
 * 幻境灵壁 - Canvas / WebGL 物理粒子交互着色器引擎
 * 支持将任何图片实时解构成数万灵动粒子，并与鼠标/触控/声波产生物理力场交互
 */
import { resolveImageDataUrl, loadImageSafe } from './imageResolver';
import { EffectMode, ParticleConfig, DEFAULT_PARTICLE_CONFIG, ParticleItem, MouseState } from './particleTypes';
import { updateParticlePhysics, drawParticle } from './particlePhysics';
import { buildFallbackParticles, sampleImageParticles } from './particlePixelSampler'
export * from './particleTypes'

export class MirageParticleEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D | null
  private config: ParticleConfig
  private animFrameId: number | null = null
  private particles: ParticleItem[] = []
  private mouse: MouseState = { x: -9999, y: -9999, down: false, radius: 160 }
  private isRunning = false
  private currentImage: HTMLImageElement | null = null
  private audioAnalyser: AnalyserNode | null = null
  private audioDataArray: Uint8Array<ArrayBuffer> | null = null
  private imgData: ImageData | null = null
  private data32: Uint32Array | null = null

  constructor(canvas: HTMLCanvasElement, initialConfig: ParticleConfig = DEFAULT_PARTICLE_CONFIG) {
    this.canvas = canvas
    this.ctx = canvas?.getContext ? canvas.getContext('2d', { willReadFrequently: true }) : null
    this.config = { ...initialConfig }
    if (this.canvas) {
      this.initEvents()
    }
  }

  public updateConfig(newConfig: Partial<ParticleConfig>) {
    this.config = { ...this.config, ...newConfig }
    this.mouse.radius = this.config.forceRadius
    if (newConfig.particleCount !== undefined || newConfig.effectMode !== undefined) {
      if (this.currentImage) {
        this.processImage(this.currentImage)
      }
    }
  }

  public setMousePosition(x: number, y: number, down?: boolean) {
    this.mouse.x = x
    this.mouse.y = y
    if (down !== undefined) this.mouse.down = down
  }

  public getConfig(): ParticleConfig {
    return { ...this.config }
  }

  public getCanvas(): HTMLCanvasElement {
    return this.canvas
  }

  private initEvents() {
    const handleMove = (e: MouseEvent) => {
      const rect = this.canvas.getBoundingClientRect()
      const scaleX = this.canvas.width / (rect.width || 1)
      const scaleY = this.canvas.height / (rect.height || 1)
      this.mouse.x = (e.clientX - rect.left) * scaleX
      this.mouse.y = (e.clientY - rect.top) * scaleY
    }

    const handleLeave = () => {
      this.mouse.x = -9999
      this.mouse.y = -9999
      this.mouse.down = false
    }

    this.canvas.addEventListener('mousemove', handleMove)
    this.canvas.addEventListener('mouseleave', handleLeave)
    this.canvas.addEventListener('mousedown', () => { this.mouse.down = true })
    this.canvas.addEventListener('mouseup', () => { this.mouse.down = false })
  }

  /**
   * 外部或容器尺寸变化时触发自适应重采样
   */
  public resize(customW?: number, customH?: number) {
    this.resizeCanvasToImage(this.currentImage, customW, customH)
    this.imgData = null
    this.data32 = null
    if (this.currentImage) {
      try {
        this.processImage(this.currentImage)
      } catch {
        this.generateFallbackParticles()
      }
    } else {
      this.generateFallbackParticles()
    }
  }

  /**
   * 载入图片并解析其像素颜色，生成物理粒子拓扑
   */
  public async loadImage(imageUrl: string): Promise<void> {
    if (!imageUrl) return

    if (this.particles.length === 0) {
      this.resizeCanvasToImage(null)
      this.generateFallbackParticles()
      if (!this.isRunning) this.start()
    } else {
      for (const p of this.particles) {
        p.vx += (Math.random() - 0.5) * 12
        p.vy += (Math.random() - 0.5) * 12
      }
    }

    try {
      const resolvedUrl = await resolveImageDataUrl(imageUrl)
      const img = await loadImageSafe(resolvedUrl)
      if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
        this.currentImage = img
        this.resizeCanvasToImage(img)
        try {
          this.processImage(img)
        } catch {
          this.generateFallbackParticles()
        }
      } else {
        this.generateFallbackParticles()
      }
      if (!this.isRunning) this.start()
    } catch (err) {
      console.warn('[MirageEngine] 图片加载异常，保持备用粒子:', err)
    }
  }

  private generateFallbackParticles() {
    this.particles = buildFallbackParticles(this.canvas.width || 1280, this.canvas.height || 720, this.config)
  }

  private resizeCanvasToImage(img: HTMLImageElement | null, customW?: number, customH?: number) {
    if (customW && customH && customW > 0 && customH > 0) {
      this.canvas.width = customW
      this.canvas.height = customH
      return
    }
    // 若 canvas 已经有显式设置的有效分辨率（如动态桌面全景多屏或超采样），严禁被默认高度覆写破坏
    if (this.canvas.width >= 640 && this.canvas.height >= 360) {
      return
    }
    const parent = this.canvas.parentElement
    const rect = parent ? parent.getBoundingClientRect() : null
    const maxW = Math.floor(rect?.width || parent?.clientWidth || this.canvas.clientWidth || 1920)
    const maxH = Math.floor(rect?.height || parent?.clientHeight || this.canvas.clientHeight || 1080)
    if (maxW > 0 && maxH > 0) {
      this.canvas.width = maxW
      this.canvas.height = maxH
    }
  }

  private processImage(img: HTMLImageElement) {
    if (!this.ctx || this.canvas.width <= 0 || this.canvas.height <= 0) return
    this.particles = sampleImageParticles(img, this.canvas.width, this.canvas.height, this.config)
  }

  public start() {
    if (this.isRunning) return
    this.isRunning = true
    this.renderLoop()
  }

  public stop() {
    this.isRunning = false
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  private renderLoop = () => {
    if (!this.isRunning || !this.ctx) return

    const w = this.canvas.width
    const h = this.canvas.height
    if (w <= 0 || h <= 0) {
      this.animFrameId = requestAnimationFrame(this.renderLoop)
      return
    }

    // 维护 32 位直接像素缓冲区，实现零 Draw Call 极致渲染性能
    if (!this.imgData || this.imgData.width !== w || this.imgData.height !== h) {
      this.imgData = this.ctx.createImageData(w, h)
      this.data32 = new Uint32Array(this.imgData.data.buffer)
    }

    const data32 = this.data32
    if (!data32) {
      this.animFrameId = requestAnimationFrame(this.renderLoop)
      return
    }

    // 快速清空底色为暗夜深色 (0xFF160D09 对应 rgba(9, 13, 22, 1))
    data32.fill(0xFF160D09)

    let audioBoost = 1.0
    if (this.config.enableAudioSync && this.audioAnalyser && this.audioDataArray) {
      this.audioAnalyser.getByteFrequencyData(this.audioDataArray)
      let sum = 0
      for (let i = 0; i < 32; i++) sum += this.audioDataArray[i]
      audioBoost = 1.0 + (sum / 32 / 255) * 2.5
    }

    const len = this.particles.length
    const isGrid = this.config.effectMode === 'grid_mesh'

    for (let i = 0; i < len; i++) {
      const p = this.particles[i]
      updateParticlePhysics(p, this.mouse, this.config, audioBoost)

      const px = (p.x + 0.5) | 0
      const py = (p.y + 0.5) | 0
      if (px >= 0 && px < w && py >= 0 && py < h) {
        // ABGR 格式写入 32 位整型像素
        const color = (0xFF << 24) | (p.b << 16) | (p.g << 8) | p.r
        const idx = py * w + px
        data32[idx] = color

        // 柔和微粒光斑与网格粒子扩展 (1.6px ~ 3px)
        if (p.size >= 1.6) {
          if (px + 1 < w) data32[idx + 1] = color
          if (py + 1 < h) {
            data32[idx + w] = color
            if (px + 1 < w) data32[idx + w + 1] = color
          }
          if (isGrid && p.size >= 2.4) {
            if (px + 2 < w) data32[idx + 2] = color
            if (py + 2 < h) data32[idx + w * 2] = color
          }
        }
      }
    }

    // 单帧仅 1 次直接内存上屏，彻底消除 30,000+ 次 beginPath/fill 性能灾难
    this.ctx.putImageData(this.imgData, 0, 0)
    this.animFrameId = requestAnimationFrame(this.renderLoop)
  }

  public destroy() {
    this.stop()
    this.particles = []
    this.imgData = null
    this.data32 = null
  }
}
