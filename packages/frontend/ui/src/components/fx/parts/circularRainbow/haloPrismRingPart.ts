/**
 * 圆形彩虹零件 1: 双重3D环形光谱色散环零件 (HaloPrismRingPart)
 * 物理学真实色散：主虹红在外紫在内，副霓红在内紫在外(二次全反射光谱倒序)，3D透视倾角投影
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { HaloPrismRingConfig } from '../../engines/circularRainbowTypes'
import { Point3D, ProjectedPoint } from '../../engines/cosmicOrbitTypes'

// 真实主虹光学波段 (外红 -> 内紫)
const PRIMARY_SPECTRUM = [
  'rgba(239, 68, 68, 0.75)',   // 红
  'rgba(249, 115, 22, 0.70)',  // 橙
  'rgba(234, 179, 8, 0.70)',   // 黄
  'rgba(34, 197, 94, 0.65)',   // 绿
  'rgba(6, 182, 212, 0.65)',   // 青
  'rgba(59, 130, 246, 0.70)',  // 蓝
  'rgba(168, 85, 247, 0.65)',  // 紫
]

// 真实副霓光学波段 (外紫 -> 内红，光谱倒序)
const SECONDARY_SPECTRUM = [
  'rgba(168, 85, 247, 0.40)',  // 紫
  'rgba(59, 130, 246, 0.42)',  // 蓝
  'rgba(6, 182, 212, 0.40)',   // 青
  'rgba(34, 197, 94, 0.40)',   // 绿
  'rgba(234, 179, 8, 0.42)',   // 黄
  'rgba(249, 115, 22, 0.42)',  // 橙
  'rgba(239, 68, 68, 0.45)',   // 红
]

export class HaloPrismRingPart {
  private time = 0

  constructor(private config: HaloPrismRingConfig) {}

  public setConfig(config: HaloPrismRingConfig) {
    this.config = config
  }

  public update(dt: number) {
    this.time += dt * 0.5
  }

  public render(
    ctx: CanvasRenderingContext2D,
    project: (pt: Point3D) => ProjectedPoint,
    centerX: number,
    centerY: number,
    shockwave: number
  ) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    const breath = 1 + Math.sin(this.time * 1.5) * 0.015 + shockwave * 0.12
    const pR = this.config.primaryRadius * breath
    const sR = this.config.secondaryRadius * breath
    const w = this.config.bandWidth * (1 + shockwave * 0.4)

    // 1. 渲染外圈副霓 (Secondary Rainbow, 光谱倒序，更柔和)
    this.renderRainbowBand(
      ctx, project, centerX, centerY,
      sR, w * 1.15, SECONDARY_SPECTRUM,
      this.config.secondaryBrightness * (1 + shockwave * 0.5)
    )

    // 2. 渲染主虹与副霓之间的亚历山大暗带 (微弱降暗遮罩)
    this.renderDarkBand(ctx, project, centerX, centerY, pR + w * 0.5, sR - w * 0.5)

    // 3. 渲染内圈主虹 (Primary Rainbow, 高亮纯净饱和光谱)
    this.renderRainbowBand(
      ctx, project, centerX, centerY,
      pR, w, PRIMARY_SPECTRUM,
      this.config.primaryBrightness * (1 + shockwave * 0.8)
    )

    ctx.restore()
  }

  private renderRainbowBand(
    ctx: CanvasRenderingContext2D,
    project: (pt: Point3D) => ProjectedPoint,
    centerX: number,
    centerY: number,
    radius: number,
    bandWidth: number,
    spectrum: string[],
    brightness: number
  ) {
    const layers = spectrum.length
    const segments = 84
    const stepW = bandWidth / layers

    for (let l = 0; l < layers; l++) {
      const curR = radius - (bandWidth * 0.5) + (l * stepW)
      ctx.beginPath()

      for (let i = 0; i <= segments; i++) {
        const theta = (i / segments) * Math.PI * 2
        const p3d = this.compute3DRingPoint(curR, theta)
        const proj = project(p3d)
        const sx = centerX + proj.x
        const sy = centerY + proj.y

        if (i === 0) ctx.moveTo(sx, sy)
        else ctx.lineTo(sx, sy)
      }

      ctx.closePath()
      ctx.strokeStyle = spectrum[l]
      ctx.lineWidth = stepW * 1.5
      ctx.globalAlpha = Math.max(0.05, Math.min(1.0, brightness))
      ctx.stroke()
    }
  }

  private renderDarkBand(
    ctx: CanvasRenderingContext2D,
    project: (pt: Point3D) => ProjectedPoint,
    centerX: number,
    centerY: number,
    innerR: number,
    outerR: number
  ) {
    if (outerR <= innerR) return
    const midR = (innerR + outerR) * 0.5
    const segments = 64
    ctx.beginPath()

    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2
      const p3d = this.compute3DRingPoint(midR, theta)
      const proj = project(p3d)
      const sx = centerX + proj.x
      const sy = centerY + proj.y

      if (i === 0) ctx.moveTo(sx, sy)
      else ctx.lineTo(sx, sy)
    }

    ctx.closePath()
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.18)'
    ctx.lineWidth = outerR - innerR
    ctx.globalAlpha = 0.35
    ctx.stroke()
  }

  private compute3DRingPoint(radius: number, theta: number): Point3D {
    const x0 = Math.cos(theta) * radius
    const y0 = 0
    const z0 = Math.sin(theta) * radius

    // 旋转 Pitch
    const cosP = Math.cos(this.config.pitch), sinP = Math.sin(this.config.pitch)
    const y1 = y0 * cosP - z0 * sinP
    const z1 = y0 * sinP + z0 * cosP

    // 旋转 Yaw
    const cosY = Math.cos(this.config.yaw), sinY = Math.sin(this.config.yaw)
    const x2 = x0 * cosY + z1 * sinY
    const z2 = -x0 * sinY + z1 * cosY

    // 旋转 Roll
    const cosR = Math.cos(this.config.roll), sinR = Math.sin(this.config.roll)
    const x3 = x2 * cosR - y1 * sinR
    const y3 = x2 * sinR + y1 * cosR

    return { x: x3, y: y3, z: z2 }
  }
}
