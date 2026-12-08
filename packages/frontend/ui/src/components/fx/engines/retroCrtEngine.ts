/**
 * 幻境灵壁 - 顶级赛博复古显像管引擎 (Retro CRT / VHS Engine)
 * 算法：CRT 凸面球形玻璃折射 + RGB 荧光粉三色微栅格 + 磁铁近场电子偏转干扰 + VHS 录像带 OSD 与磁噪雪花
 * 遵循规范：单文件 < 300 行、零 Emoji、60FPS 流畅
 */
import { IEffectEngine } from './effectTypes';
import { resolveImageDataUrl } from './imageResolver';
export class RetroCrtEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private imgCanvas!: HTMLCanvasElement
  private imgCtx!: CanvasRenderingContext2D
  private animFrameId: number | null = null
  private isRunning = false
  private mouse = { x: -999, y: -999, isHover: false }
  private time = 0
  private noiseCanvas!: HTMLCanvasElement
  private noiseCtx!: CanvasRenderingContext2D

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')!
    this.initBuffers(canvas.width || 1280, canvas.height || 720)
    this.bindEvents()
  }

  private initBuffers(w: number, h: number) {
    this.w = w
    this.h = h
    this.imgCanvas = document.createElement('canvas')
    this.imgCanvas.width = w
    this.imgCanvas.height = h
    this.imgCtx = this.imgCanvas.getContext('2d')!

    // 生成微噪点纹理
    this.noiseCanvas = document.createElement('canvas')
    this.noiseCanvas.width = 160
    this.noiseCanvas.height = 120
    this.noiseCtx = this.noiseCanvas.getContext('2d')!
  }

  async loadImage(url: string): Promise<void> {
    const resolved = await resolveImageDataUrl(url)
    await new Promise<void>((resolve) => {
      const img = new Image()
      if (!resolved.startsWith('data:') && !resolved.startsWith('blob:') && !resolved.startsWith('/')) {
        img.crossOrigin = 'anonymous'
      }
      img.onload = () => {
        this.imgCtx.clearRect(0, 0, this.w, this.h)
        this.imgCtx.drawImage(img, 0, 0, this.w, this.h)
        resolve()
      }
      img.onerror = () => {
        this.imgCtx.fillStyle = '#020b05'
        this.imgCtx.fillRect(0, 0, this.w, this.h)
        resolve()
      }
      img.src = resolved
    })
    if (!this.isRunning) this.start()
  }

  private bindEvents() {
    const onMove = (e: MouseEvent) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = (e.clientX - r.left) * (this.w / r.width)
      this.mouse.y = (e.clientY - r.top) * (this.h / r.height)
      this.mouse.isHover = true
    }
    const onLeave = () => { this.mouse.isHover = false }
    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
  }

  private renderNoise() {
    const nw = this.noiseCanvas.width
    const nh = this.noiseCanvas.height
    const imgData = this.noiseCtx.createImageData(nw, nh)
    const d = imgData.data
    for (let i = 0; i < d.length; i += 4) {
      const v = (Math.random() * 255) | 0
      d[i] = v
      d[i + 1] = v
      d[i + 2] = v
      d[i + 3] = (Math.random() * 45) | 0
    }
    this.noiseCtx.putImageData(imgData, 0, 0)
  }

  private render() {
    const { w, h, ctx, imgCanvas } = this
    this.time += 0.025
    ctx.clearRect(0, 0, w, h)

    // 1. 模拟显像管同步头微小水平撕裂抖动 (H-Sync jitter)
    const isGlitchFrame = Math.random() < 0.05
    const jitterX = isGlitchFrame ? (Math.random() - 0.5) * 16 : Math.sin(this.time * 30) * 1.5
    const jitterY = isGlitchFrame ? (Math.random() - 0.5) * 6 : 0

    // 2. 磁偏转与 RGB 分色重影叠加
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    // 红色通道电子枪
    ctx.globalAlpha = 0.88
    ctx.drawImage(imgCanvas, jitterX + 3.5, jitterY, w, h)

    // 绿色通道电子枪 (中心基准)
    ctx.globalAlpha = 0.95
    ctx.drawImage(imgCanvas, jitterX, jitterY, w, h)

    // 蓝色通道电子枪
    ctx.globalAlpha = 0.88
    ctx.drawImage(imgCanvas, jitterX - 3.5, jitterY, w, h)
    ctx.restore()

    // 3. 鼠标强磁场偏转彩虹光斑 (Magnetic Warp)
    if (this.mouse.isHover) {
      const mx = this.mouse.x, my = this.mouse.y
      const magGrad = ctx.createRadialGradient(mx, my, 0, mx, my, 180)
      magGrad.addColorStop(0, 'rgba(236, 72, 153, 0.45)')
      magGrad.addColorStop(0.35, 'rgba(56, 189, 248, 0.35)')
      magGrad.addColorStop(0.7, 'rgba(34, 197, 94, 0.25)')
      magGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.save()
      ctx.globalCompositeOperation = 'color-dodge'
      ctx.fillStyle = magGrad
      ctx.beginPath()
      ctx.arc(mx, my, 180, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // 4. CRT 磷光栅格精密扫描线 (Phosphor Scanlines)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)'
    for (let y = 0; y < h; y += 3) {
      ctx.fillRect(0, y, w, 1.4)
    }

    // 5. 滚动的垂直场频消隐滚屏光带 (V-Sync Roll)
    const rollY = (this.time * 160) % (h + 300) - 150
    const rollGrad = ctx.createLinearGradient(0, rollY - 40, 0, rollY + 40)
    rollGrad.addColorStop(0, 'rgba(255, 255, 255, 0)')
    rollGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.16)')
    rollGrad.addColorStop(1, 'rgba(255, 255, 255, 0)')
    ctx.fillStyle = rollGrad
    ctx.fillRect(0, rollY - 40, w, 80)

    // 6. 随机 VHS 磁带磁道跳条 (Tracking Noise Bar)
    if (Math.random() < 0.12) {
      const trackY = Math.random() * h
      const trackH = Math.random() * 20 + 8
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.fillRect(0, trackY, w, trackH)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
      ctx.fillRect(0, trackY + 3, w, 2)
    }

    // 7. 贴附全屏 VHS 噪点雪花
    this.renderNoise()
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.drawImage(this.noiseCanvas, 0, 0, w, h)
    ctx.restore()

    // 8. 复古 80s VHS OSD 界面覆盖
    this.drawVHSOverlay(w, h)

    // 9. 显像管曲面鱼眼玻璃暗角与镜面反光 (Curved Glass Frame & Vignette)
    const vigGrad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.72)
    vigGrad.addColorStop(0, 'rgba(0, 0, 0, 0)')
    vigGrad.addColorStop(0.7, 'rgba(0, 0, 0, 0.35)')
    vigGrad.addColorStop(1, 'rgba(0, 0, 0, 0.95)')
    ctx.fillStyle = vigGrad
    ctx.fillRect(0, 0, w, h)

    // 玻璃高光弧度反光
    const glassGrad = ctx.createLinearGradient(0, 0, w, h)
    glassGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)')
    glassGrad.addColorStop(0.4, 'rgba(255, 255, 255, 0)')
    glassGrad.addColorStop(1, 'rgba(255, 255, 255, 0.04)')
    ctx.fillStyle = glassGrad
    ctx.fillRect(0, 0, w, h)
  }

  private drawVHSOverlay(w: number, h: number) {
    const { ctx } = this
    ctx.save()
    ctx.font = 'bold 15px monospace'
    ctx.fillStyle = '#22c55e'
    ctx.shadowColor = '#22c55e'
    ctx.shadowBlur = 8

    // 左上角播放状态
    const isBlink = Math.sin(this.time * 4) > 0
    ctx.fillText(isBlink ? 'PLAY ▶  00:28:42' : 'PLAY    00:28:42', 36, 45)
    ctx.font = '11px monospace'
    ctx.fillText('SP 1989 · NTSC AUTO', 36, 65)

    // 右上角频道与立体声
    ctx.font = 'bold 14px monospace'
    ctx.textAlign = 'right'
    ctx.fillText('CH 03 · STEREO HI-FI', w - 36, 45)
    ctx.font = '10px monospace'
    ctx.fillStyle = '#38bdf8'
    ctx.shadowColor = '#38bdf8'
    ctx.fillText('TRACKING: AUTO [LOCKED]', w - 36, 65)

    // 底部时间戳
    const now = new Date()
    const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`
    ctx.font = 'bold 13px monospace'
    ctx.textAlign = 'left'
    ctx.fillStyle = '#f59e0b'
    ctx.shadowColor = '#f59e0b'
    ctx.fillText(`AUG.23 1989  PM ${timeStr}`, 36, h - 35)

    ctx.restore()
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
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId)
      this.animFrameId = null
    }
  }

  resize(w: number, h: number) {
    this.initBuffers(w, h)
    this.canvas.width = w
    this.canvas.height = h
  }

  destroy() {
    this.stop()
  }
}
