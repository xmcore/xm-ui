/**
 * 幻境灵壁 - 顶级代码重铸引擎 (Cyber Matrix Reconstruction Engine)
 * 算法：3D 景深字符流 + 鼠标数字解密透镜 + 慢速清晰流动 + 支持自定义流动字符
 * 遵循规范：单文件 < 300 行、零 Emoji、60FPS 极清流畅
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl, loadImageSafe } from './imageResolver';

export interface MatrixRainConfig {
  characters: string
  speed: number
  fontSize: number
}

export const DEFAULT_MATRIX_RAIN_CONFIG: MatrixRainConfig = {
  characters: '0123456789ABCDEF01X$#*+=-~/\\|<>{}[]:;!%?&^@',
  speed: 0.8,
  fontSize: 13,
}

interface MatrixDrop {
  x: number
  y: number
  speed: number
  chars: string[]
  length: number
  depth: number
}

export class MatrixRainEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private drops: MatrixDrop[] = []
  private config: MatrixRainConfig = { ...DEFAULT_MATRIX_RAIN_CONFIG }

  constructor(canvas: HTMLCanvasElement, customConfig?: Partial<MatrixRainConfig>) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    if (customConfig) this.config = { ...this.config, ...customConfig }
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
  }

  public updateConfig(cfg: Partial<MatrixRainConfig>) {
    this.config = { ...this.config, ...cfg }
    // 字符或速度变更时立即刷新正在下落的字符池
    const chars = this.config.characters && this.config.characters.length > 0
      ? this.config.characters
      : DEFAULT_MATRIX_RAIN_CONFIG.characters
    for (const drop of this.drops) {
      drop.speed = this.config.speed * (0.8 + Math.random() * 0.8) * drop.depth
      for (let j = 0; j < drop.chars.length; j++) {
        if (Math.random() < 0.4) {
          drop.chars[j] = chars[Math.floor(Math.random() * chars.length)]
        }
      }
    }
  }

  private getCharPool(): string {
    return this.config.characters && this.config.characters.length > 0
      ? this.config.characters
      : DEFAULT_MATRIX_RAIN_CONFIG.characters
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w
    this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d', { willReadFrequently: true })!

    const colWidth = Math.max(14, this.config.fontSize + 3)
    const cols = Math.floor(w / colWidth)
    this.drops = []
    const chars = this.getCharPool()

    for (let i = 0; i < cols; i++) {
      const depth = 0.5 + Math.random() * 0.9
      const length = Math.floor(10 + Math.random() * 22)
      const dropChars: string[] = []
      for (let j = 0; j < length; j++) {
        dropChars.push(chars[Math.floor(Math.random() * chars.length)])
      }
      this.drops.push({
        x: i * colWidth + (Math.random() - 0.5) * 4,
        y: Math.random() * -h * 1.5,
        speed: this.config.speed * (0.8 + Math.random() * 0.8) * depth,
        chars: dropChars,
        length,
        depth,
      })
    }
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    const el = await loadImageSafe(resolved, url)
    if (el) {
      this.imgCtx.clearRect(0, 0, this.w, this.h)
      this.imgCtx.drawImage(el, 0, 0, this.w, this.h)
    } else {
      this.imgCtx.fillStyle = '#020d06'
      this.imgCtx.fillRect(0, 0, this.w, this.h)
    }
    if (!this.isRunning) this.start()
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    const charPool = this.getCharPool()

    // 1. 底图绘制 (带微弱冷调暗化)
    ctx.drawImage(imgCanvas, 0, 0, w, h)
    ctx.fillStyle = 'rgba(2, 10, 6, 0.76)'
    ctx.fillRect(0, 0, w, h)

    // 2. 绘制 3D 景深矩阵代码雨 (慢速优雅流动，清晰可读)
    ctx.font = `bold ${this.config.fontSize}px monospace`
    for (let i = 0; i < this.drops.length; i++) {
      const drop = this.drops[i]
      drop.y += drop.speed

      if (drop.y - drop.length * (this.config.fontSize + 3) > h) {
        drop.y = Math.random() * -120
        drop.speed = this.config.speed * (0.8 + Math.random() * 0.8) * drop.depth
      }

      // 偶尔温和变异一个字符
      if (Math.random() < 0.08) {
        const idx = Math.floor(Math.random() * drop.length)
        drop.chars[idx] = charPool[Math.floor(Math.random() * charPool.length)]
      }

      for (let j = 0; j < drop.length; j++) {
        const cy = drop.y - j * (this.config.fontSize + 3)
        if (cy < -20 || cy > h + 20) continue

        const alpha = Math.max(0, 1 - j / drop.length) * drop.depth
        if (j === 0) {
          // 头部高能白辉光
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha + 0.3)})`
          ctx.shadowColor = '#22c55e'
          ctx.shadowBlur = 10
        } else if (j < 3) {
          ctx.fillStyle = `rgba(134, 239, 172, ${alpha})`
          ctx.shadowColor = '#15803d'
          ctx.shadowBlur = 5
        } else {
          ctx.fillStyle = `rgba(34, 197, 94, ${alpha * 0.85})`
          ctx.shadowBlur = 0
        }

        ctx.fillText(drop.chars[j] || '0', drop.x, cy)
      }
    }
    ctx.shadowBlur = 0
  }

  start() {
    if (this.isRunning) return
    this.isRunning = true
    const loop = () => {
      if (!this.isRunning) return
      this.render()
      this.animFrameId = requestAnimationFrame(loop)
    }
    this.animFrameId = requestAnimationFrame(loop)
  }

  stop() {
    this.isRunning = false
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  resize(w: number, h: number) {
    this.initBuffers(w, h)
  }

  destroy() {
    this.stop()
  }
}
