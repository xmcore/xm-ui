/**
 * 圆形彩虹零件 4: 鼠标拨雾扰动与光谱涟漪零件 (SpectralRipplePart)
 * 划过水汽与彩虹激发光谱震颤、点击激荡同心七彩激波与飞溅水露
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { SpectralRippleConfig } from '../../engines/circularRainbowTypes'

interface ShockwaveWave {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  colorIndex: number
}

interface SplashDroplet {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  alpha: number
}

export class SpectralRipplePart {
  private waves: ShockwaveWave[] = []
  private droplets: SplashDroplet[] = []
  private colors = [
    'rgba(239, 68, 68, 0.65)',
    'rgba(234, 179, 8, 0.65)',
    'rgba(34, 197, 94, 0.65)',
    'rgba(56, 189, 248, 0.65)',
    'rgba(168, 85, 247, 0.65)',
  ]

  constructor(private config: SpectralRippleConfig) {}

  public setConfig(config: SpectralRippleConfig) {
    this.config = config
  }

  public triggerShockwave(x: number, y: number) {
    for (let i = 0; i < 3; i++) {
      this.waves.push({
        x,
        y,
        radius: 10 + i * 15,
        maxRadius: 240 + i * 50,
        alpha: 0.85,
        colorIndex: (this.waves.length + i) % this.colors.length,
      })
    }

    // 迸发飞溅水雾微滴
    for (let j = 0; j < 24; j++) {
      const angle = Math.random() * Math.PI * 2
      const speed = 40 + Math.random() * 120
      this.droplets.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 1.2 + Math.random() * 2.2,
        alpha: 0.9,
      })
    }
  }

  public triggerMouseSweep(x: number, y: number) {
    if (Math.random() > 0.4) return
    this.waves.push({
      x,
      y,
      radius: 5,
      maxRadius: 65,
      alpha: 0.45,
      colorIndex: Math.floor(Math.random() * this.colors.length),
    })
  }

  public update(dt: number) {
    const decay = this.config.dampingSpeed * dt

    // 1. 推进冲击波波纹
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i]
      w.radius += 180 * dt
      w.alpha -= decay * 0.4
      if (w.alpha <= 0 || w.radius >= w.maxRadius) {
        this.waves.splice(i, 1)
      }
    }

    // 2. 推进水滴物理重力飞溅
    for (let j = this.droplets.length - 1; j >= 0; j--) {
      const d = this.droplets[j]
      d.x += d.vx * dt
      d.y += d.vy * dt
      d.vy += 65 * dt // 峡谷重力微下沉
      d.alpha -= dt * 1.5
      if (d.alpha <= 0) {
        this.droplets.splice(j, 1)
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    if (this.waves.length === 0 && this.droplets.length === 0) return
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    // 渲染光谱同心波纹
    for (const w of this.waves) {
      ctx.beginPath()
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2)
      ctx.strokeStyle = this.colors[w.colorIndex]
      ctx.lineWidth = 2.5
      ctx.globalAlpha = Math.max(0, w.alpha)
      ctx.stroke()
    }

    // 渲染飞溅的高光水露微滴
    for (const d of this.droplets) {
      ctx.beginPath()
      ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.globalAlpha = Math.max(0, d.alpha)
      ctx.fill()
    }

    ctx.restore()
  }
}
