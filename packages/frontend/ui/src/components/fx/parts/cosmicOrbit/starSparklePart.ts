/**
 * 星际轨道零件 4: 精致公转行星与可交互业务节点 (StarSparklePart)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  StarSparkleConfig,
  Point3D,
  ProjectedPoint,
  OrbitChromaPalette,
} from '../../engines/cosmicOrbitTypes'

export interface CelestialBodyScreenPos {
  id: string
  x: number
  y: number
  radius: number
  scale: number
  alpha: number
  color: { r: number; g: number; b: number }
  name: string
  subtitle?: string
}

export interface OrbitNodeInput {
  id: string
  label: string
  subtitle?: string
  orbit?: 1 | 2 | 3
  color?: { r: number; g: number; b: number }
}

const DEFAULT_BODIES: OrbitNodeInput[] = [
  { id: 'orbit-alpha', label: '主星环节点', subtitle: 'Orbit 01 · Sync', orbit: 2 },
  { id: 'orbit-beta', label: '外环流光星', subtitle: 'Orbit 02 · Stream', orbit: 3 },
  { id: 'orbit-gamma', label: '内环脉冲核', subtitle: 'Orbit 03 · Core', orbit: 1 },
]

export class StarSparklePart {
  private time = 0
  private angles: number[] = [0.6, 2.5, 4.4]
  private currentBodies: CelestialBodyScreenPos[] = []
  private customNodes: OrbitNodeInput[] | null = null

  constructor(private config: StarSparkleConfig) {}

  public setConfig(config: StarSparkleConfig) {
    this.config = config
  }

  public setNodes(nodes?: OrbitNodeInput[]) {
    if (nodes && nodes.length > 0) {
      this.customNodes = nodes
      this.angles = nodes.map((_, i) => (i / nodes.length) * Math.PI * 2 + 0.4)
    } else {
      this.customNodes = null
      this.angles = [0.6, 2.5, 4.4]
    }
  }

  public getBodies(): CelestialBodyScreenPos[] {
    return this.currentBodies
  }

  public update(dt: number) {
    this.time += dt * this.config.twinkleSpeed
    const nodes = this.customNodes || DEFAULT_BODIES
    for (let i = 0; i < nodes.length; i++) {
      const orbit = nodes[i].orbit ?? ((i % 3) + 1)
      const speed = orbit === 1 ? 0.65 : orbit === 2 ? 0.42 : 0.28
      this.angles[i] = ((this.angles[i] ?? i) + dt * speed) % (Math.PI * 2)
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    project: (pt: Point3D) => ProjectedPoint,
    centerX: number,
    centerY: number,
    palette?: OrbitChromaPalette,
    isLight = true,
    fitScale = 1
  ) {
    ctx.save()
    ctx.globalCompositeOperation = isLight ? 'source-over' : 'screen'

    const colPri = palette?.primary || { r: 37, g: 99, b: 235 }
    const colHigh = palette?.highlight || { r: 14, g: 165, b: 233 }
    const colAcc = palette?.accent || { r: 99, g: 102, b: 241 }
    const paletteList = [colPri, colHigh, colAcc]

    const nodes = this.customNodes || DEFAULT_BODIES
    const bodies: CelestialBodyScreenPos[] = []

    for (let i = 0; i < nodes.length; i++) {
      const node = nodes[i]
      const orbit = node.orbit ?? ((i % 3) + 1)
      const radius = orbit === 1 ? 92 : orbit === 2 ? 134 : 174
      const tiltX = orbit === 1 ? 0 : orbit === 2 ? 0.14 : -0.18
      const angle = this.angles[i] ?? 0

      const cosT = Math.cos(tiltX)
      const sinT = Math.sin(tiltX)
      const rx = Math.cos(angle) * radius
      const rz = Math.sin(angle) * radius
      const p = project({ x: rx, y: rz * sinT, z: rz * cosT })

      const sx = centerX + p.x
      const sy = centerY + p.y
      const sphereR = Math.max(4.5, (orbit === 2 ? 8.2 : 6.2) * fitScale * (0.85 + p.alpha * 0.25))
      const col = node.color || paletteList[i % paletteList.length]

      // 行星柔和光晕
      const glowGrad = ctx.createRadialGradient(sx, sy, 0, sx, sy, sphereR * 2.4)
      glowGrad.addColorStop(0, `rgba(${col.r}, ${col.g}, ${col.b}, ${isLight ? 0.28 : 0.45})`)
      glowGrad.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glowGrad
      ctx.beginPath()
      ctx.arc(sx, sy, sphereR * 2.4, 0, Math.PI * 2)
      ctx.fill()

      // 主星环行星加精致单层土星光环
      if (orbit === 2 && i === 0) {
        ctx.save()
        ctx.translate(sx, sy)
        ctx.rotate(-0.32)
        ctx.scale(1, 0.38)
        ctx.beginPath()
        ctx.arc(0, 0, sphereR * 1.95, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(${col.r}, ${col.g}, ${col.b}, ${isLight ? 0.55 : 0.72})`
        ctx.lineWidth = Math.max(1.2, sphereR * 0.22)
        ctx.stroke()
        ctx.restore()
      }

      // 立体球体渐变
      const bodyGrad = ctx.createRadialGradient(
        sx - sphereR * 0.32, sy - sphereR * 0.32, sphereR * 0.08,
        sx, sy, sphereR
      )
      bodyGrad.addColorStop(0, '#ffffff')
      bodyGrad.addColorStop(0.45, `rgba(${col.r}, ${col.g}, ${col.b}, 0.92)`)
      bodyGrad.addColorStop(1, `rgba(${Math.round(col.r * 0.55)}, ${Math.round(col.g * 0.55)}, ${Math.round(col.b * 0.65)}, 0.98)`)

      ctx.fillStyle = bodyGrad
      ctx.beginPath()
      ctx.arc(sx, sy, sphereR, 0, Math.PI * 2)
      ctx.fill()

      bodies.push({
        id: node.id,
        x: sx,
        y: sy,
        radius: sphereR,
        scale: p.scale,
        alpha: p.alpha,
        color: col,
        name: node.label,
        subtitle: node.subtitle,
      })
    }

    this.currentBodies = bodies
    ctx.restore()
  }
}
