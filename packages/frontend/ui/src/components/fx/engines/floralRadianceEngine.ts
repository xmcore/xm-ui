/**
 * 幻境灵壁 - 花境流光旗舰特效引擎 (Floral Radiance - P0)
 * 算法：泊松分层花海散布 + 动态微光漫游 + 避让力场 + 呼吸微风 + 诗词排版
 * 遵循规范：零表情符号、单文件 < 300 行
 */
import { IEffectEngine } from './effectTypes'
import { resolveImageDataUrl, loadImageSafe } from './imageResolver'
import { FlowerInstance, FloralTheme, FLORAL_PALETTES } from './floralTypes'
import { LightSource, drawFlower, drawFloralPoetry } from './floralRenderer'

export class FloralRadianceEngine implements IEffectEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private w = 0
  private h = 0
  private flowers: FlowerInstance[] = []
  private animFrameId: number | null = null
  private isRunning = false
  private time = 0
  private mouse = { x: -999, y: -999, active: false }
  private imgEl: HTMLImageElement | null = null
  private currentTheme: FloralTheme = 'crimson_joy'
  private showPoetry = false
  private poetryTitle = ''
  private poetrySub = ''

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d', { willReadFrequently: true })!
    this.w = canvas.width || 1280
    this.h = canvas.height || 720
    this.bindEvents()
    this.generateFlowers()
  }

  public setTheme(theme: FloralTheme) {
    this.currentTheme = theme
    this.generateFlowers()
  }

  public setPoetry(show: boolean, title?: string, sub?: string) {
    this.showPoetry = show
    if (title) this.poetryTitle = title
    if (sub) this.poetrySub = sub
  }

  async loadImage(url: string): Promise<void> {
    try {
      const resolved = await resolveImageDataUrl(url)
      const el = await loadImageSafe(resolved)
      if (el) {
        this.imgEl = el
      }
    } catch {
      // 降级使用纯净幽夜黑底
    }
    if (!this.isRunning) this.start()
  }

  private generateFlowers() {
    const { w, h, currentTheme } = this
    this.flowers = []
    const palettes = FLORAL_PALETTES[currentTheme]

    // 根据屏幕面积密度自适应花朵数量 (160~320 朵)
    const baseCount = Math.min(360, Math.max(160, Math.floor((w * h) / 3800)))

    for (let i = 0; i < baseCount; i++) {
      const layer = i % 10 < 3 ? 0 : i % 10 < 8 ? 1 : 2 // 30% 远景, 50% 中景, 20% 近景
      const scale = layer === 0 ? 0.48 + Math.random() * 0.22 : layer === 1 ? 0.78 + Math.random() * 0.35 : 1.15 + Math.random() * 0.4
      const x = Math.random() * (w + 40) - 20
      const y = Math.random() * (h + 40) - 20
      const palette = palettes[Math.floor(Math.random() * palettes.length)]
      const petalCount = Math.floor(Math.random() * 3) + 5 // 5~7 瓣

      this.flowers.push({
        x,
        y,
        baseX: x,
        baseY: y,
        scale,
        layer,
        rotation: Math.random() * Math.PI * 2,
        petalCount,
        palette,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.015,
        currentSway: 0,
        vx: 0,
        vy: 0,
      })
    }

    // 按景深排序：远景先画，近景最后画，确保立体遮挡正确
    this.flowers.sort((a, b) => a.layer - b.layer || a.scale - b.scale)
  }

  private bindEvents() {
    const updateCoord = (clientX: number, clientY: number) => {
      const r = this.canvas.getBoundingClientRect()
      this.mouse.x = Math.round((clientX - r.left) * (this.w / r.width))
      this.mouse.y = Math.round((clientY - r.top) * (this.h / r.height))
      this.mouse.active = true
    }

    const onMove = (e: MouseEvent) => updateCoord(e.clientX, e.clientY)
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateCoord(e.touches[0].clientX, e.touches[0].clientY)
      }
    }
    const onLeave = () => { this.mouse.active = false }

    this.canvas.addEventListener('mousemove', onMove)
    this.canvas.addEventListener('mouseleave', onLeave)
    this.canvas.addEventListener('touchstart', onTouch, { passive: true })
    this.canvas.addEventListener('touchmove', onTouch, { passive: true })
    this.canvas.addEventListener('touchend', onLeave)
  }

  private render() {
    const { ctx, w, h, flowers, time, imgEl, mouse } = this
    ctx.clearRect(0, 0, w, h)

    // 1. 底图全景居中等比覆盖 (cover 模式保持高清鲜活真实感)
    if (imgEl && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
      const iw = imgEl.naturalWidth
      const ih = imgEl.naturalHeight
      const scale = Math.max(w / iw, h / ih)
      const dw = iw * scale
      const dh = ih * scale
      const dx = (w - dw) * 0.5
      const dy = (h - dh) * 0.5
      ctx.globalAlpha = 0.88
      ctx.drawImage(imgEl, dx, dy, dw, dh)
      ctx.globalAlpha = 1.0
      ctx.fillStyle = 'rgba(5, 6, 8, 0.16)'
      ctx.fillRect(0, 0, w, h)
    }
    // 无底图时保持透明通道，使花海与流光直接叠加融合于底层超清动态视频或深色基底

    // 2. 模拟两组大自然漫游巡航光源 (漂移流光)
    const mainLightX = w * (0.5 + Math.sin(time * 0.015) * 0.35)
    const mainLightY = h * (0.45 + Math.cos(time * 0.02) * 0.3)
    const subLightX = w * (0.3 + Math.cos(time * 0.012 + 2) * 0.3)
    const subLightY = h * (0.6 + Math.sin(time * 0.018 + 1) * 0.25)

    const lights: LightSource[] = [
      { x: mainLightX, y: mainLightY, radius: Math.max(w, h) * 0.42, intensity: 1.0, color: '#fef08a' },
      { x: subLightX, y: subLightY, radius: Math.max(w, h) * 0.3, intensity: 0.6, color: '#fed7aa' },
    ]

    // 如果鼠标或触摸处于活跃状态，附加指尖流光点
    if (mouse.active) {
      lights.push({ x: mouse.x, y: mouse.y, radius: 260, intensity: 1.2, color: '#ffffff' })
    }

    // 3. 绘制暗夜碎碎花阵列
    for (let i = 0; i < flowers.length; i++) {
      const f = flowers[i]

      // 自然微风摇曳
      f.currentSway = Math.sin(time * f.swaySpeed + f.swayPhase) * 0.12

      // 鼠标 / 手指斥力避让力场与弹簧恢复
      if (mouse.active) {
        const dx = f.x - mouse.x
        const dy = f.y - mouse.y
        const dist = Math.hypot(dx, dy)
        if (dist < 180 && dist > 0) {
          const force = (1 - dist / 180) * 8
          f.vx += (dx / dist) * force
          f.vy += (dy / dist) * force
        }
      }

      // 阻尼回弹
      f.vx += (f.baseX - f.x) * 0.05
      f.vy += (f.baseY - f.y) * 0.05
      f.vx *= 0.82
      f.vy *= 0.82
      f.x += f.vx
      f.y += f.vy

      drawFlower(ctx, f, lights)
    }

    // 4. 如果显式开启了文字排版图层且内容不为空，才进行绘制
    if (this.showPoetry && (this.poetryTitle || this.poetrySub)) {
      drawFloralPoetry(ctx, w, h, this.poetryTitle, this.poetrySub)
    }
  }

  public start() {
    if (this.isRunning) return
    this.isRunning = true
    const loop = () => {
      if (!this.isRunning) return
      this.time++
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
    this.generateFlowers()
  }

  public destroy() {
    this.stop()
    this.flowers = []
    this.imgEl = null
  }
}
