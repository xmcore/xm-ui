/**
 * 星际轨道总装渲染器 (CosmicOrbitRenderer)
 * 自适应黄金构图 + 3D 透视投影 + 轻盈轨道星环与恒星核
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  CosmicOrbitConfig,
  Point3D,
  ProjectedPoint,
} from './cosmicOrbitTypes'
import { OrbitRingPart } from '../parts/cosmicOrbit/orbitRingPart'
import { CelestialCorePart } from '../parts/cosmicOrbit/celestialCorePart'
import { PolarJetPart } from '../parts/cosmicOrbit/polarJetPart'
import { StarSparklePart, type CelestialBodyScreenPos } from '../parts/cosmicOrbit/starSparklePart'
import { OrbitChromaFieldPart, type CosmicThemeMode } from '../parts/cosmicOrbit/orbitChromaFieldPart'

export class CosmicOrbitRenderer {
  public readonly chromaField: OrbitChromaFieldPart
  public readonly orbitRing: OrbitRingPart
  public readonly core: CelestialCorePart
  public readonly polarJet: PolarJetPart
  public readonly sparkle: StarSparklePart

  private bgImage: HTMLImageElement | null = null
  private fov = 760
  private cameraDistance = 880
  private pitch = 0.46
  private yaw = -0.32
  private roll = 0.08
  private targetPitch = 0.46
  private targetYaw = -0.32
  private currentCenterX = -1
  private currentCenterY = -1
  private lastBodies: CelestialBodyScreenPos[] = []

  constructor(private config: CosmicOrbitConfig) {
    this.chromaField = new OrbitChromaFieldPart(config)
    this.orbitRing = new OrbitRingPart(config.orbitRing)
    this.core = new CelestialCorePart(config.core)
    this.polarJet = new PolarJetPart(config.polarJet)
    this.sparkle = new StarSparklePart(config.sparkle)
  }

  public setTheme(theme: CosmicThemeMode) {
    this.chromaField.setTheme(theme)
  }

  public setBackgroundImage(img: HTMLImageElement | null, width = 1280, height = 720) {
    this.bgImage = img
    if (img) {
      this.chromaField.analyzeImage(img, width, height)
      this.chromaField.setTheme('cosmos')
    }
  }

  public updateConfig(config: Partial<CosmicOrbitConfig>) {
    this.config = { ...this.config, ...config }
    this.chromaField.setConfig(this.config)
    if (config.orbitRing) this.orbitRing.setConfig(this.config.orbitRing)
    if (config.core) this.core.setConfig(this.config.core)
    if (config.polarJet) this.polarJet.setConfig(this.config.polarJet)
    if (config.sparkle) this.sparkle.setConfig(this.config.sparkle)
  }

  public setMouseParallax(relX: number, relY: number) {
    const sens = this.config.mouseSensitivity
    this.targetYaw = -0.32 + (relX - 0.5) * 0.65 * sens
    this.targetPitch = 0.46 + (relY - 0.5) * 0.45 * sens
  }

  public resetView() {
    this.targetPitch = 0.46
    this.targetYaw = -0.32
  }

  public getBodies(): CelestialBodyScreenPos[] {
    return this.lastBodies
  }

  public update(dt: number, shockwave: number) {
    this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 4.5)
    this.pitch += (this.targetPitch - this.pitch) * Math.min(1, dt * 4.5)
    this.yaw += dt * 0.045 * this.config.orbitRing.speedMultiplier

    this.orbitRing.update(dt, shockwave)
    this.core.update(dt)
    this.polarJet.update(dt, shockwave)
    this.sparkle.update(dt)
  }

  public render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    shockwave: number
  ) {
    ctx.clearRect(0, 0, width, height)

    // 1. 渲染背景与细腻微尘
    this.chromaField.renderBackground(ctx, this.bgImage, width, height)
    const palette = this.chromaField.getPalette()
    const isLight = !this.bgImage && this.chromaField.getTheme() === 'light'

    // 2. 黄金居中构图（仅当存在自定义底图且开启热点吸附时偏移）
    const anchor = this.chromaField.getAnchor()
    let targetX = width * 0.5
    let targetY = height * 0.52
    if (this.bgImage && this.config.autoAnchorToHotspot && anchor) {
      targetX = anchor.normX * width
      targetY = anchor.normY * height
    }

    if (this.currentCenterX < 0) {
      this.currentCenterX = targetX
      this.currentCenterY = targetY
    } else {
      this.currentCenterX += (targetX - this.currentCenterX) * 0.12
      this.currentCenterY += (targetY - this.currentCenterY) * 0.12
    }

    const cx = this.currentCenterX
    const cy = this.currentCenterY

    this.chromaField.updateAndRenderUpdraft(ctx, 0.016, width, height, cx, cy)

    // 3. 按画布短边自适应缩放比例，确保任意尺寸容器下星环完整不裁切
    const minDim = Math.min(width, height)
    const fitScale = Math.max(0.38, Math.min(1.9, minDim / 340))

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

      const depth = this.cameraDistance + z2
      const scale = (depth > 10 ? this.fov / depth : 1.0) * fitScale
      const alpha = Math.max(0.22, Math.min(1.0, (z2 + 420) / 840))

      return {
        x: x3 * scale,
        y: y3 * scale,
        scale,
        alpha,
      }
    }

    // 4. 分层有序渲染：精密星环 -> 微弱引力微光 -> 行星节点 -> 玻璃态恒星核
    this.orbitRing.render(ctx, project, cx, cy, palette, isLight)
    this.sparkle.render(ctx, project, cx, cy, palette, isLight, fitScale)
    this.lastBodies = this.sparkle.getBodies()
    this.polarJet.render(ctx, cx, cy, palette, this.lastBodies, isLight, fitScale)
    this.core.render(ctx, cx, cy, shockwave, palette, isLight, fitScale)
  }
}
