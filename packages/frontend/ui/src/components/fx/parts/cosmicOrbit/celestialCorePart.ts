/**
 * 星际轨道零件 2: 玻璃态恒星核与能量脉冲环 (CelestialCorePart)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { CelestialCoreConfig, OrbitChromaPalette } from '../../engines/cosmicOrbitTypes'

export class CelestialCorePart {
  private time = 0

  constructor(private config: CelestialCoreConfig) {}

  public setConfig(config: CelestialCoreConfig) {
    this.config = config
  }

  public update(dt: number) {
    this.time += dt * this.config.pulseSpeed
  }

  public render(
    ctx: CanvasRenderingContext2D,
    centerX: number,
    centerY: number,
    shockwave: number,
    palette?: OrbitChromaPalette,
    isLight = true,
    fitScale = 1
  ) {
    ctx.save()
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'screen'

    const breath = 1 + Math.sin(this.time * 2.2) * 0.05 + Math.max(0, shockwave) * 0.25
    const baseR = Math.max(12, 22 * fitScale * breath)

    const colPri = palette?.primary || { r: 37, g: 99, b: 235 }
    const colHigh = palette?.highlight || { r: 14, g: 165, b: 233 }
    const colAcc = palette?.accent || { r: 99, g: 102, b: 241 }

    // 1. 柔和日冕外晕
    const haloGrad = ctx.createRadialGradient(
      centerX, centerY, baseR * 0.2,
      centerX, centerY, baseR * 2.4
    )
    haloGrad.addColorStop(0, `rgba(${colPri.r}, ${colPri.g}, ${colPri.b}, ${isLight ? 0.24 : 0.42})`)
    haloGrad.addColorStop(0.5, `rgba(${colAcc.r}, ${colAcc.g}, ${colAcc.b}, ${isLight ? 0.09 : 0.16})`)
    haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')

    ctx.beginPath()
    ctx.arc(centerX, centerY, baseR * 2.4, 0, Math.PI * 2)
    ctx.fillStyle = haloGrad
    ctx.fill()

    // 2. 外围细密刻度光环
    ctx.beginPath()
    ctx.arc(centerX, centerY, baseR * 1.15, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(${colPri.r}, ${colPri.g}, ${colPri.b}, ${isLight ? 0.28 : 0.45})`
    ctx.lineWidth = 1.1
    ctx.setLineDash([4, 4])
    ctx.stroke()
    ctx.setLineDash([])

    // 3. 立体球形恒星内核（高光渐变 + 清晰边界）
    const coreGrad = ctx.createRadialGradient(
      centerX - baseR * 0.28, centerY - baseR * 0.28, baseR * 0.06,
      centerX, centerY, baseR * 0.72
    )
    coreGrad.addColorStop(0, '#ffffff')
    coreGrad.addColorStop(0.42, `rgba(${colHigh.r}, ${colHigh.g}, ${colHigh.b}, 0.92)`)
    coreGrad.addColorStop(1, `rgba(${colPri.r}, ${colPri.g}, ${colPri.b}, 0.95)`)

    ctx.beginPath()
    ctx.arc(centerX, centerY, baseR * 0.72, 0, Math.PI * 2)
    ctx.fillStyle = coreGrad
    ctx.fill()

    ctx.beginPath()
    ctx.arc(centerX, centerY, baseR * 0.72, 0, Math.PI * 2)
    ctx.strokeStyle = isLight ? 'rgba(255, 255, 255, 0.85)' : 'rgba(255, 255, 255, 0.45)'
    ctx.lineWidth = 1.4
    ctx.stroke()

    // 4. 点击水波能量涟漪
    if (shockwave > 0.01) {
      const maxPower = 1.8
      const progress = Math.max(0, Math.min(1, 1 - shockwave / maxPower))
      const shockR = Math.max(baseR, baseR * (1 + progress * 4.5))
      const alpha = Math.max(0, Math.min(1, shockwave * 0.55))

      ctx.beginPath()
      ctx.arc(centerX, centerY, shockR, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(${colPri.r}, ${colPri.g}, ${colPri.b}, ${alpha})`
      ctx.lineWidth = 1.8
      ctx.stroke()
    }

    ctx.restore()
  }
}
