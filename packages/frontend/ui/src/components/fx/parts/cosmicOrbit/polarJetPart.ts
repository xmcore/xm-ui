/**
 * 星际轨道零件 3: 轻盈极轴微光与柔和弧线桥接 (PolarJetPart)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { PolarJetConfig, OrbitChromaPalette } from '../../engines/cosmicOrbitTypes'
import { CelestialBodyScreenPos } from './starSparklePart'

export class PolarJetPart {
  private time = 0

  constructor(private config: PolarJetConfig) {}

  public setConfig(config: PolarJetConfig) {
    this.config = config
  }

  public update(dt: number, shockwave: number) {
    const boost = 1 + shockwave * 1.8
    this.time += dt * boost
  }

  public render(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    palette?: OrbitChromaPalette,
    bodies?: CelestialBodyScreenPos[],
    isLight = true,
    fitScale = 1
  ) {
    ctx.save()
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'screen'

    const colPri = palette?.primary || { r: 37, g: 99, b: 235 }
    const colHigh = palette?.highlight || { r: 14, g: 165, b: 233 }

    // 极轻盈的极轴渐变光柱（仅在开启时以柔和淡光呈现，不遮挡星环）
    if (this.config.enabled) {
      const len = 110 * fitScale
      const grad = ctx.createLinearGradient(centerX, centerY - len, centerX, centerY + len)
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)')
      grad.addColorStop(0.5, `rgba(${colHigh.r}, ${colHigh.g}, ${colHigh.b}, ${isLight ? 0.12 : 0.22})`)
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

      ctx.strokeStyle = grad
      ctx.lineWidth = 1.2
      ctx.beginPath()
      ctx.moveTo(centerX, centerY - len)
      ctx.lineTo(centerX, centerY + len)
      ctx.stroke()
    }

    // 仅在主行星与恒星核之间绘制一条极细柔的引力导引虚线（彻底移除满屏激光弦与叠字）
    if (bodies && bodies.length > 0) {
      const primary = bodies[0]
      ctx.strokeStyle = `rgba(${colPri.r}, ${colPri.g}, ${colPri.b}, ${isLight ? 0.14 : 0.22})`
      ctx.lineWidth = 0.9
      ctx.setLineDash([3, 4])
      ctx.beginPath()
      ctx.moveTo(centerX, centerY)
      ctx.lineTo(primary.x, primary.y)
      ctx.stroke()
      ctx.setLineDash([])
    }

    ctx.restore()
  }
}
