/**
 * 圆形彩虹零件 2: 峡谷瀑布升腾水汽云雾零件 (WaterfallMistPart)
 * 峡谷升腾云汽、气溶胶浮尘微粒、阳光穿透漫反射
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { WaterfallMistConfig } from '../../engines/circularRainbowTypes'

interface MistParticle {
  x: number
  y: number
  radius: number
  baseAlpha: number
  speedY: number
  speedX: number
  growth: number
  wobblePhase: number
}

export class WaterfallMistPart {
  private particles: MistParticle[] = []
  private time = 0

  constructor(private config: WaterfallMistConfig) {
    this.initParticles(1280, 720)
  }

  public setConfig(config: WaterfallMistConfig) {
    this.config = config
  }

  public initParticles(w: number, h: number) {
    this.particles = []
    const count = this.config.mistDensity
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle(w, h, true))
    }
  }

  private createParticle(w: number, h: number, randomY = false): MistParticle {
    return {
      x: (w * 0.25) + Math.random() * (w * 0.55),
      y: randomY ? h * 0.4 + Math.random() * (h * 0.6) : h + Math.random() * 40,
      radius: 20 + Math.random() * 55,
      baseAlpha: 0.08 + Math.random() * 0.22,
      speedY: -(this.config.riseSpeed * (0.6 + Math.random() * 0.8)),
      speedX: (Math.random() - 0.5) * 12,
      growth: 6 + Math.random() * 12,
      wobblePhase: Math.random() * Math.PI * 2,
    }
  }

  public update(dt: number, w: number, h: number) {
    this.time += dt
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i]
      p.y += p.speedY * dt
      p.x += (p.speedX + Math.sin(this.time * 1.5 + p.wobblePhase) * 8) * dt
      p.radius += p.growth * dt

      // 超出屏幕上方或变淡消失后从底部峡谷重新生成
      if (p.y < h * 0.2 || p.radius > 120) {
        this.particles[i] = this.createParticle(w, h, false)
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    for (const p of this.particles) {
      // 计算随高度上升逐渐消散的透明度曲线
      const alpha = p.baseAlpha * this.config.opacity * Math.max(0, Math.min(1, (p.y - 100) / 300))
      if (alpha <= 0.01 || p.radius <= 0) continue

      const safePR = Math.max(0.5, p.radius)
      const grad = ctx.createRadialGradient(
        p.x, p.y, safePR * 0.1,
        p.x, p.y, safePR
      )
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.45)')
      grad.addColorStop(0.4, 'rgba(241, 245, 249, 0.25)')
      grad.addColorStop(0.8, 'rgba(226, 232, 240, 0.08)')
      grad.addColorStop(1, 'rgba(203, 213, 225, 0)')

      ctx.beginPath()
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
      ctx.fillStyle = grad
      ctx.globalAlpha = alpha
      ctx.fill()
    }

    ctx.restore()
  }
}
