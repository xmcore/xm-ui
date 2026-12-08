/**
 * 幻境灵壁 / 全局公共组件 - 星云深空 (Cosmic Nebula) 视效引擎
 * 算法：底图色谱矩阵萃取 + 体积等离子星云气旋 + 3D 景深星系透视 + 恒星十字衍射光芒 + 鼠标黑洞引力透镜 + 色谱流星雨
 * 架构规范：汽车零件级模块化总装架构、单文件 <= 300 行死锁红线、零 Emoji、60FPS 流畅
 */
import { IEffectEngine } from './effectTypes'
import { resolveImageDataUrl } from './imageResolver'
import {
  CosmicNebulaConfig,
  DEFAULT_COSMIC_NEBULA_CONFIG,
} from './cosmicNebulaTypes'
import { CosmicNebulaRenderer } from './cosmicNebulaRenderer'

export class CosmicNebulaEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private currentImg: HTMLImageElement | null = null
  private renderer: CosmicNebulaRenderer
  private animFrameId: number | null = null
  private isRunning = false
  private lastTime = 0

  // 解除事件绑定的清理函数
  private unbindEventsFn: (() => void) | null = null

  constructor(canvas: HTMLCanvasElement, customConfig?: Partial<CosmicNebulaConfig>) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    const mergedConfig: CosmicNebulaConfig = {
      ...DEFAULT_COSMIC_NEBULA_CONFIG,
      ...customConfig,
    }
    this.renderer = new CosmicNebulaRenderer(mergedConfig)
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w
    this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d', { willReadFrequently: true })!
    this.renderer.resize(w, h)
  }

  public updateConfig(config: Partial<CosmicNebulaConfig>) {
    this.renderer.updateConfig(config)
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    await new Promise<void>((resolve) => {
      const img = new Image()
      if (!resolved.startsWith('data:') && !resolved.startsWith('blob:') && !resolved.startsWith('/')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => {
        this.currentImg = img
        this.updateImgCover(img)
        resolve()
      }
      img.onerror = () => {
        this.currentImg = null
        this.imgCtx.fillStyle = '#060810'
        this.imgCtx.fillRect(0, 0, this.w, this.h)
        this.renderer.onImageAnalyzed(this.imgCanvas, this.imgCtx, this.w, this.h)
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private updateImgCover(img: HTMLImageElement) {
    if (this.w <= 0 || this.h <= 0) return
    const imgW = img.naturalWidth || this.w
    const imgH = img.naturalHeight || this.h
    const scale = Math.max(this.w / imgW, this.h / imgH)
    const drawW = imgW * scale
    const drawH = imgH * scale
    const offsetX = (this.w - drawW) * 0.5
    const offsetY = (this.h - drawH) * 0.5

    this.imgCtx.clearRect(0, 0, this.w, this.h)
    this.imgCtx.drawImage(img, offsetX, offsetY, drawW, drawH)
    // 触发底层色彩与纹理提取分析
    this.renderer.onImageAnalyzed(this.imgCanvas, this.imgCtx, this.w, this.h)
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      const relX = (e.clientX - r.left) / (r.width || 1)
      const relY = (e.clientY - r.top) / (r.height || 1)
      this.renderer.setPointerPosition(relX, relY, true, this.w, this.h)
    }

    const onLeave = () => {
      this.renderer.setPointerPosition(0.5, 0.5, false, this.w, this.h)
    }

    const onTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const t = e.touches[0]
        const r = this.canvas.getBoundingClientRect()
        const relX = (t.clientX - r.left) / (r.width || 1)
        const relY = (t.clientY - r.top) / (r.height || 1)
        this.renderer.setPointerPosition(relX, relY, true, this.w, this.h)
      }
    }

    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.canvas.addEventListener('touchstart', onTouch, { passive: true })
    this.canvas.addEventListener('touchmove', onTouch, { passive: true })
    this.canvas.addEventListener('touchend', onLeave)

    this.unbindEventsFn = () => {
      this.canvas.removeEventListener('mousemove', onMove)
      this.canvas.removeEventListener('mouseleave', onLeave)
      this.canvas.removeEventListener('touchstart', onTouch)
      this.canvas.removeEventListener('touchmove', onTouch)
      this.canvas.removeEventListener('touchend', onLeave)
    }
  }

  private loop = (timestamp: number) => {
    if (!this.isRunning) return
    if (!this.lastTime) this.lastTime = timestamp
    const dt = Math.min(0.05, (timestamp - this.lastTime) / 1000)
    this.lastTime = timestamp

    this.renderer.render(this.ctx, this.imgCanvas, this.w, this.h, dt)
    this.animFrameId = requestAnimationFrame(this.loop)
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    this.lastTime = 0
    this.animFrameId = requestAnimationFrame(this.loop)
  }

  stop() {
    this.isRunning = false
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  resize(w: number, h: number) {
    if (w <= 0 || h <= 0) return
    this.canvas.width = w
    this.canvas.height = h
    this.initBuffers(w, h)
    if (this.currentImg) {
      this.updateImgCover(this.currentImg)
    }
  }

  destroy() {
    this.stop()
    if (this.unbindEventsFn) {
      this.unbindEventsFn()
      this.unbindEventsFn = null
    }
    this.currentImg = null
  }
}
