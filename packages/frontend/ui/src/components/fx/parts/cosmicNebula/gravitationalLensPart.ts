/**
 * 星云深空 - 原子零件 4: 黑洞引力透镜与时空涟漪零件 (Gravitational Lens Part)
 * 职责：
 * 1. 追踪鼠标/触控交互坐标并平滑 Lerp 滤波
 * 2. 模拟爱因斯坦引力透镜时空弯曲光环 (Einstein Gravitational Halo)
 * 3. 释放基于底图高光色的引力能量涟漪 (Gravitational Wave Ripples)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { NebulaChromaPalette, RgbColor } from '../../engines/cosmicNebulaTypes'

interface GravityRipple {
  x: number
  y: number
  radius: number
  maxRadius: number
  alpha: number
  colorRgb: RgbColor
}

export class GravitationalLensPart {
  private currentX = -9999
  private currentY = -9999
  private targetX = -9999
  private targetY = -9999
  private isHover = false
  private ripples: GravityRipple[] = []
  private lastRippleTime = 0

  public setPointer(x: number, y: number, hover: boolean) {
    this.targetX = x
    this.targetY = y
    this.isHover = hover
  }

  public getPointer(): { x: number; y: number; isHover: boolean } {
    return { x: this.currentX, y: this.currentY, isHover: this.isHover }
  }

  public triggerShockwave(x: number, y: number, colorRgb: RgbColor) {
    this.ripples.push({
      x,
      y,
      radius: 12,
      maxRadius: 280,
      alpha: 0.85,
      colorRgb,
    })
  }

  public updateAndRender(
    ctx: CanvasRenderingContext2D,
    dt: number,
    time: number,
    palette: NebulaChromaPalette
  ) {
    if (!this.isHover && this.ripples.length === 0) return

    // 平滑追踪鼠标
    if (this.currentX < -1000) {
      this.currentX = this.targetX
      this.currentY = this.targetY
    } else {
      this.currentX += (this.targetX - this.currentX) * Math.min(1.0, dt * 10)
      this.currentY += (this.targetY - this.currentY) * Math.min(1.0, dt * 10)
    }

    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    // 1. 绘制鼠标黑洞引力透镜光环
    if (this.isHover && this.currentX > -500) {
      const cx = this.currentX
      const cy = this.currentY
      const { r, g, b } = palette.highlight

      // 核心微引力光环
      const haloRadius = 45 + Math.sin(time * 3) * 6
      const haloGrad = ctx.createRadialGradient(cx, cy, 5, cx, cy, haloRadius)
      haloGrad.addColorStop(0, `rgba(255, 255, 255, 0.45)`)
      haloGrad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, 0.22)`)
      haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')

      ctx.fillStyle = haloGrad
      ctx.beginPath()
      ctx.arc(cx, cy, haloRadius, 0, Math.PI * 2)
      ctx.fill()

      // 爱因斯坦时空透镜微圆弧线
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.35)`
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.arc(cx, cy, haloRadius * 0.72, time * 1.5, time * 1.5 + Math.PI * 1.2)
      ctx.stroke()

      // 周期性发射微引力涟漪
      if (time - this.lastRippleTime > 1.2) {
        this.triggerShockwave(cx, cy, palette.accent)
        this.lastRippleTime = time
      }
    }

    // 2. 渲染引力能量涟漪队列
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rip = this.ripples[i]
      rip.radius += dt * 110
      rip.alpha = Math.max(0, 0.65 * (1 - rip.radius / rip.maxRadius))

      if (rip.alpha <= 0.01 || rip.radius >= rip.maxRadius) {
        this.ripples.splice(i, 1)
        continue
      }

      const { r, g, b } = rip.colorRgb
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${rip.alpha})`
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2)
      ctx.stroke()
    }

    ctx.restore()
  }
}
