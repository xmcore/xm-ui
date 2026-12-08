/**
 * 星云深空 - 原子零件 2: 体积等离子星云气旋零件 (Volumetric Nebula Gas Part)
 * 职责：
 * 1. 根据底图色谱与高光热区，生成 3~4 组有机呼吸的星云等离子气旋
 * 2. 气团随时间自然膨胀、收缩与漂移，具有真实的体积光影感
 * 3. 使用复合 Screen/Lighter 光照混合，使壁纸光源与深空星云完美交融
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  NebulaChromaPalette,
  LuminanceHotspot,
  VolumetricGasNode,
  CosmicNebulaConfig,
} from '../../engines/cosmicNebulaTypes'

export class VolumetricNebulaGasPart {
  private nodes: VolumetricGasNode[] = []

  constructor(private config: CosmicNebulaConfig) {}

  public setConfig(cfg: Partial<CosmicNebulaConfig>) {
    this.config = { ...this.config, ...cfg }
  }

  public rebuildGasNodes(palette: NebulaChromaPalette, hotspots: LuminanceHotspot[], w: number, h: number) {
    this.nodes = []
    const baseRadius = Math.min(w, h) * 0.38

    // 针对每个提取到的底图高光热区，派生主等离子星云
    hotspots.forEach((spot, idx) => {
      const col = idx === 0 ? palette.highlight : idx === 1 ? palette.accent : palette.primary
      this.nodes.push({
        normX: spot.normX,
        normY: spot.normY,
        radius: baseRadius * (0.85 + spot.luminance * 0.35),
        colorRgb: col,
        pulsePhase: idx * 1.5,
        pulseSpeed: 0.8 + idx * 0.25,
        driftAngle: idx * 2.1,
      })
    })

    // 补充 1 组深空反差环境气团 (Secondary ambient glow)
    this.nodes.push({
      normX: 0.5,
      normY: 0.5,
      radius: baseRadius * 1.35,
      colorRgb: palette.secondary,
      pulsePhase: 3.2,
      pulseSpeed: 0.6,
      driftAngle: 4.5,
    })
  }

  public render(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    yaw: number,
    pitch: number
  ) {
    if (this.nodes.length === 0 || w <= 0 || h <= 0) return
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    const intensity = this.config.nebulaIntensity

    for (const node of this.nodes) {
      // 星云中心随时间与 3D 相机倾角微漂移
      const driftX = Math.cos(time * 0.35 + node.driftAngle) * 28 + yaw * 120
      const driftY = Math.sin(time * 0.28 + node.driftAngle) * 22 + pitch * 90
      const cx = node.normX * w + driftX
      const cy = node.normY * h + driftY

      // 体积膨胀呼吸脉冲
      const pulse = Math.sin(time * node.pulseSpeed + node.pulsePhase) * 24
      const currentRadius = Math.max(40, node.radius + pulse)

      const { r, g, b } = node.colorRgb

      // 构建多阶柔和放射状星云梯度
      const safeR = Math.max(1, currentRadius)
      const grad = ctx.createRadialGradient(cx, cy, safeR * 0.08, cx, cy, safeR)
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${0.28 * intensity})`)
      grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${0.16 * intensity})`)
      grad.addColorStop(0.70, `rgba(${r}, ${g}, ${b}, ${0.06 * intensity})`)
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(cx, cy, currentRadius, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }
}
