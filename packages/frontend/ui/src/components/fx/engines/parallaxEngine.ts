/**
 * 幻境灵壁 - 深度视差特效引擎 (Depth Parallax Engine - P1)
 * 算法：多层亮度/频域深度分层提取 + 鼠标实时3D透视位移 + 呼吸景深
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
interface DepthLayer {
  canvas: HTMLCanvasElement
  depth: number // 0 (远景) ~ 1 (近景)
}

export class ParallaxEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private layers: DepthLayer[] = []
  private animFrameId: number | null = null
  private isRunning = false
  private targetOffset = { x: 0, y: 0 }
  private currentOffset = { x: 0, y: 0 }
  private time = 0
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
        this.extractLayers(img)
        resolve()
      }
      img.onerror = () => {
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private extractLayers(img: HTMLImageElement) {
    const { w, h } = this
    this.layers = []

    // 辅助分析 Canvas
    const tempCanvas = document.createElement('canvas')
    tempCanvas.width = w
    tempCanvas.height = h
    const tempCtx = tempCanvas.getContext('2d', { willReadFrequently: true })!
    tempCtx.drawImage(img, 0, 0, w, h)

    let imgData: ImageData
    try {
      imgData = tempCtx.getImageData(0, 0, w, h)
    } catch {
      // 跨域受阻时使用单层模拟
      const fallbackLayer = document.createElement('canvas')
      fallbackLayer.width = w
      fallbackLayer.height = h
      fallbackLayer.getContext('2d')!.drawImage(img, 0, 0, w, h)
      this.layers.push({ canvas: fallbackLayer, depth: 0.5 })
      return
    }

    const d = imgData.data
    const layerThresholds = [
      { min: 0, max: 80, depth: 0.15 },    // 深色底远景
      { min: 81, max: 160, depth: 0.45 },  // 中景
      { min: 161, max: 255, depth: 0.90 }, // 高亮前景
    ]

    for (const conf of layerThresholds) {
      const lCanvas = document.createElement('canvas')
      lCanvas.width = w
      lCanvas.height = h
      const lCtx = lCanvas.getContext('2d', { willReadFrequently: true })!
      const lData = lCtx.createImageData(w, h)
      const ld = lData.data

      for (let i = 0; i < d.length; i += 4) {
        const brightness = (d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000
        if (brightness >= conf.min && brightness <= conf.max) {
          ld[i] = d[i]
          ld[i + 1] = d[i + 1]
          ld[i + 2] = d[i + 2]
          ld[i + 3] = d[i + 3]
        }
      }
      lCtx.putImageData(lData, 0, 0)
      this.layers.push({ canvas: lCanvas, depth: conf.depth })
    }
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1
      this.targetOffset.x = nx * 36
      this.targetOffset.y = ny * 24
    }
    const onLeave = () => {
      this.targetOffset.x = 0
      this.targetOffset.y = 0
    }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
  }

  private render() {
    const { ctx, w, h, layers, currentOffset, targetOffset, imgEl, time } = this

    // 缓动追随鼠标
    currentOffset.x += (targetOffset.x - currentOffset.x) * 0.08
    currentOffset.y += (targetOffset.y - currentOffset.y) * 0.08

    ctx.clearRect(0, 0, w, h)

    // 底图轻微缩放作为兜底背景
    if (imgEl) {
      const scale = 1.06
      const sw = w * scale
      const sh = h * scale
      const sx = (w - sw) / 2 + currentOffset.x * 0.1
      const sy = (h - sh) / 2 + currentOffset.y * 0.1
      ctx.drawImage(imgEl, sx, sy, sw, sh)
    }

    // 绘制多层视差叠加（加微弱自动呼吸运动）
    const breathX = Math.sin(time * 0.02) * 6
    const breathY = Math.cos(time * 0.02) * 4

    for (let i = 0; i < layers.length; i++) {
      const layer = layers[i]
      const ox = (currentOffset.x + breathX) * layer.depth
      const oy = (currentOffset.y + breathY) * layer.depth
      ctx.drawImage(layer.canvas, ox, oy, w, h)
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
    if (this.imgEl) this.extractLayers(this.imgEl)
  }

  destroy() {
    this.stop()
    this.layers = []
    this.imgEl = null
  }
}
