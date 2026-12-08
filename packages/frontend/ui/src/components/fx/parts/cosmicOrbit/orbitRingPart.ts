/**
 * 星际轨道零件 1: 精密 3D 椭圆星环与流光轨迹 (OrbitRingPart)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  OrbitRingConfig,
  Point3D,
  ProjectedPoint,
  OrbitChromaPalette,
} from '../../engines/cosmicOrbitTypes'

export class OrbitRingPart {
  private time = 0
  private streamPhase = 0

  constructor(private config: OrbitRingConfig) {}

  public setConfig(config: OrbitRingConfig) {
    this.config = config
  }

  public update(dt: number, shockwave: number) {
    const spd = this.config.speedMultiplier
    const boost = 1 + shockwave * 2.5
    this.time += dt * spd * boost
    this.streamPhase = (this.streamPhase + dt * 0.85 * spd * boost) % (Math.PI * 2)
  }

  public render(
    ctx: CanvasRenderingContext2D,
    project: (pt: Point3D) => ProjectedPoint,
    centerX: number,
    centerY: number,
    palette?: OrbitChromaPalette,
    isLight = true
  ) {
    ctx.save()
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'screen'

    const colPri = palette?.primary || { r: 37, g: 99, b: 235 }
    const colHigh = palette?.highlight || { r: 14, g: 165, b: 233 }
    const colAcc = palette?.accent || { r: 99, g: 102, b: 241 }

    // 以归一化 3D 半径（92 / 132 / 168）配合 fitScale 完整居中展示
    this.renderTrack(ctx, project, centerX, centerY, 92, 0, colAcc, isLight ? 0.24 : 0.35, 1.0, [4, 5])
    this.renderTrack(ctx, project, centerX, centerY, 134, 0.14, colPri, isLight ? 0.42 : 0.55, 1.4, [])
    this.renderTrack(ctx, project, centerX, centerY, 174, -0.18, colHigh, isLight ? 0.28 : 0.38, 1.1, [8, 6])

    // 沿主星环与外环绘制柔和流光弧段
    this.renderStreamArc(ctx, project, centerX, centerY, 134, 0.14, this.streamPhase, colPri, isLight)
    this.renderStreamArc(ctx, project, centerX, centerY, 174, -0.18, -this.streamPhase * 0.7 + 2.1, colAcc, isLight)

    ctx.restore()
  }

  private renderTrack(
    ctx: CanvasRenderingContext2D,
    project: (pt: Point3D) => ProjectedPoint,
    cx: number,
    cy: number,
    radius: number,
    tiltX: number,
    col: { r: number; g: number; b: number },
    alpha: number,
    lineWidth: number,
    dash: number[]
  ) {
    const steps = 80
    const cosT = Math.cos(tiltX)
    const sinT = Math.sin(tiltX)

    ctx.beginPath()
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * Math.PI * 2
      const rx = Math.cos(theta) * radius
      const rz = Math.sin(theta) * radius
      const p = project({
        x: rx,
        y: rz * sinT,
        z: rz * cosT,
      })
      if (i === 0) ctx.moveTo(cx + p.x, cy + p.y)
      else ctx.lineTo(cx + p.x, cy + p.y)
    }
    ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${alpha})`
    ctx.lineWidth = lineWidth
    ctx.setLineDash(dash)
    ctx.stroke()
    ctx.setLineDash([])
  }

  private renderStreamArc(
    ctx: CanvasRenderingContext2D,
    project: (pt: Point3D) => ProjectedPoint,
    cx: number,
    cy: number,
    radius: number,
    tiltX: number,
    baseAngle: number,
    col: { r: number; g: number; b: number },
    isLight: boolean
  ) {
    const segments = 24
    const arcLen = Math.PI * 0.38
    const cosT = Math.cos(tiltX)
    const sinT = Math.sin(tiltX)

    for (let i = 0; i < segments; i++) {
      const t0 = i / segments
      const t1 = (i + 1) / segments
      const a0 = baseAngle + t0 * arcLen
      const a1 = baseAngle + t1 * arcLen

      const p0 = project({
        x: Math.cos(a0) * radius,
        y: Math.sin(a0) * radius * sinT,
        z: Math.sin(a0) * radius * cosT,
      })
      const p1 = project({
        x: Math.cos(a1) * radius,
        y: Math.sin(a1) * radius * sinT,
        z: Math.sin(a1) * radius * cosT,
      })

      const fade = t1 * (isLight ? 0.78 : 0.92)
      ctx.beginPath()
      ctx.moveTo(cx + p0.x, cy + p0.y)
      ctx.lineTo(cx + p1.x, cy + p1.y)
      ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${fade})`
      ctx.lineWidth = 1.2 + t1 * 1.4
      ctx.lineCap = 'round'
      ctx.stroke()
    }
  }
}
