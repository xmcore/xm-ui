/**
 * 天堑飞霓与圆形彩虹总装渲染器 (CircularRainbowRenderer)
 * 装配 4 个特有原子零件 + 协同复用已有 StarSparklePart (太阳高能衍射耀斑)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import { CircularRainbowConfig } from './circularRainbowTypes'
import { Point3D, ProjectedPoint } from './cosmicOrbitTypes'
import { HaloPrismRingPart } from '../parts/circularRainbow/haloPrismRingPart'
import { WaterfallMistPart } from '../parts/circularRainbow/waterfallMistPart'
import { GrandBridgePart } from '../parts/circularRainbow/grandBridgePart'
import { SpectralRipplePart } from '../parts/circularRainbow/spectralRipplePart'
// 100% 深度复用已有零件库资产
import { StarSparklePart } from '../parts/cosmicOrbit/starSparklePart'

export class CircularRainbowRenderer {
  public readonly rainbow: HaloPrismRingPart
  public readonly mist: WaterfallMistPart
  public readonly bridge: GrandBridgePart
  public readonly ripple: SpectralRipplePart
  public readonly sunflare: StarSparklePart

  // 3D 投影相机与视差姿态
  private fov = 750
  private cameraDist = 880
  private pitch = 0.85
  private yaw = -0.25
  private roll = 0.15

  // 鼠标视差微重力跟随
  private targetX = 0
  private targetY = 0
  private curOffsetX = 0
  private curOffsetY = 0

  constructor(private config: CircularRainbowConfig) {
    this.rainbow = new HaloPrismRingPart(config.rainbow)
    this.mist = new WaterfallMistPart(config.mist)
    this.bridge = new GrandBridgePart(config.bridge)
    this.ripple = new SpectralRipplePart(config.ripple)
    this.sunflare = new StarSparklePart(config.sunflare)
  }

  public updateConfig(config: Partial<CircularRainbowConfig>) {
    if (config.rainbow) this.rainbow.setConfig(config.rainbow)
    if (config.mist) this.mist.setConfig(config.mist)
    if (config.bridge) this.bridge.setConfig(config.bridge)
    if (config.ripple) this.ripple.setConfig(config.ripple)
    if (config.sunflare) this.sunflare.setConfig(config.sunflare)
    this.config = { ...this.config, ...config }
  }

  public setMousePosition(relX: number, relY: number) {
    const sens = this.config.mouseTrackingSensitivity
    this.targetX = (relX - 0.5) * 160 * sens
    this.targetY = (relY - 0.5) * 90 * sens
  }

  public triggerShockwave(x: number, y: number) {
    this.ripple.triggerShockwave(x, y)
  }

  public triggerMouseSweep(x: number, y: number) {
    this.ripple.triggerMouseSweep(x, y)
  }

  public update(dt: number, width: number, height: number, shockwave: number) {
    // 鼠标视差平滑插值
    this.curOffsetX += (this.targetX - this.curOffsetX) * (dt * 3.5)
    this.curOffsetY += (this.targetY - this.curOffsetY) * (dt * 3.5)

    this.rainbow.update(dt)
    this.mist.update(dt, width, height)
    this.bridge.update(dt, width)
    this.ripple.update(dt)
    this.sunflare.update(dt)
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    bgImage: HTMLImageElement | null,
    shockwave: number
  ) {
    ctx.clearRect(0, 0, width, height)

    // 1. 底图层：优先绘制高清用户壁纸；若无则绘制大自然峡谷翠绿与苍穹渐变底色
    if (bgImage && bgImage.complete && bgImage.naturalWidth > 0) {
      ctx.drawImage(bgImage, 0, 0, width, height)
    } else {
      const canyonGrad = ctx.createLinearGradient(0, 0, 0, height)
      canyonGrad.addColorStop(0, '#064e3b')    // 峡谷苍翠山岭
      canyonGrad.addColorStop(0.45, '#047857')
      canyonGrad.addColorStop(0.7, '#0f766e')
      canyonGrad.addColorStop(1, '#0284c7')    // 峡谷深潭碧波
      ctx.fillStyle = canyonGrad
      ctx.fillRect(0, 0, width, height)
    }

    // 动态彩虹中心计算 (带有阳光入射角视线平滑偏移)
    const centerX = (width * 0.52) + this.curOffsetX
    const centerY = (height * 0.58) + this.curOffsetY

    // 3D 空间透视投影投射器
    const project = (p3d: Point3D): ProjectedPoint => {
      const cosP = Math.cos(this.pitch), sinP = Math.sin(this.pitch)
      const y1 = p3d.y * cosP - p3d.z * sinP
      const z1 = p3d.y * sinP + p3d.z * cosP

      const cosY = Math.cos(this.yaw), sinY = Math.sin(this.yaw)
      const x2 = p3d.x * cosY + z1 * sinY
      const z2 = -p3d.x * sinY + z1 * cosY

      const cosR = Math.cos(this.roll), sinR = Math.sin(this.roll)
      const x3 = x2 * cosR - y1 * sinR
      const y3 = x2 * sinR + y1 * cosR

      const depth = this.cameraDist + z2
      const scale = depth > 10 ? this.fov / depth : 1.0
      const alpha = Math.max(0.2, Math.min(1.0, (z2 + 450) / 900))

      return { x: x3 * scale, y: y3 * scale, scale, alpha }
    }

    // 2. 渲染峡谷升腾水汽云雾 (在底层穿透)
    this.mist.render(ctx)

    // 3. 渲染双重 3D 圆形彩虹 (主虹 + 副霓 + 亚历山大暗带)
    this.rainbow.render(ctx, project, centerX, centerY, shockwave)

    // 4. 渲染天堑大桥与流动车流 (穿插在彩虹与峡谷之间，提供宏伟三维景深)
    this.bridge.render(ctx, width, height)

    // 5. 渲染右上角阳光高能衍射耀斑 (100% 深度复用已有 StarSparklePart)
    const sunProject = (p: Point3D): ProjectedPoint => ({
      x: p.x * 0.45, y: p.y * 0.45, scale: 1.0, alpha: 0.9,
    })
    this.sunflare.render(ctx, sunProject, width * 0.88, height * 0.16)

    // 6. 渲染鼠标拨雾扰动波纹与水珠飞溅
    this.ripple.render(ctx)
  }
}
