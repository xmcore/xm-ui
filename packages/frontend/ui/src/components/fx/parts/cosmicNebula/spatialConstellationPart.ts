/**
 * 星云深空 - 原子零件 3: 3D 空间星系与高维视差星群零件 (Spatial Constellation Part)
 * 职责：
 * 1. 维护真正的 3D 空间星体系统 (X, Y, Z 坐标 + 透视投影矩阵)
 * 2. 星体颜色由其在底图投影位置的像素色彩 (Wallpaper Chroma Infusion) 深度赋能
 * 3. 驱动高维恒星呼吸闪烁与十字衍射星芒 (Diffraction Spikes)
 * 遵循规范：单文件 <= 300 行死锁红线、零 Emoji、零斜杠透明度
 */
import {
  SpatialStar,
  CosmicNebulaConfig,
  RgbColor,
} from '../../engines/cosmicNebulaTypes'
import { TextureChromaFieldPart } from './textureChromaFieldPart'

export class SpatialConstellationPart {
  private stars: SpatialStar[] = []

  constructor(private config: CosmicNebulaConfig) {}

  public setConfig(cfg: Partial<CosmicNebulaConfig>) {
    this.config = { ...this.config, ...cfg }
  }

  public initStars(w: number, h: number) {
    this.stars = []
    const count = this.config.starCount
    const spreadX = Math.max(w, 1280) * 1.2
    const spreadY = Math.max(h, 720) * 1.2

    for (let i = 0; i < count; i++) {
      const isMajor = Math.random() < 0.14
      this.stars.push({
        x: (Math.random() - 0.5) * spreadX,
        y: (Math.random() - 0.5) * spreadY,
        z: (Math.random() - 0.5) * 1000,
        vx: (Math.random() - 0.5) * 0.18,
        vy: (Math.random() - 0.5) * 0.18,
        vz: (Math.random() - 0.5) * 0.25,
        size: isMajor ? Math.random() * 2.4 + 1.6 : Math.random() * 1.2 + 0.6,
        baseBrightness: Math.random() * 0.5 + 0.5,
        twinkleSpeed: 0.03 + Math.random() * 0.05,
        twinklePhase: Math.random() * Math.PI * 2,
        hasDiffraction: isMajor,
        spikeAngle: Math.random() * Math.PI,
        spectralR: 255,
        spectralG: 255,
        spectralB: 255,
      })
    }
  }

  public updateAndRender(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number,
    yaw: number,
    pitch: number,
    chromaField: TextureChromaFieldPart
  ) {
    if (this.stars.length === 0 || w <= 0 || h <= 0) return
    ctx.save()
    ctx.globalCompositeOperation = 'screen'

    const fov = this.config.fov
    const centerX = w * 0.5
    const centerY = h * 0.5
    const cosY = Math.cos(yaw), sinY = Math.sin(yaw)
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch)
    const halfSpreadX = w * 0.7
    const halfSpreadY = h * 0.7

    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i]

      // 1. 位置更新与空间环绕回卷
      s.x += s.vx
      s.y += s.vy
      s.z += s.vz

      if (s.x < -halfSpreadX) s.x = halfSpreadX
      if (s.x > halfSpreadX) s.x = -halfSpreadX
      if (s.y < -halfSpreadY) s.y = halfSpreadY
      if (s.y > halfSpreadY) s.y = -halfSpreadY
      if (s.z < -500) s.z = 500
      if (s.z > 500) s.z = -500

      // 2. 3D 摄像机欧拉角旋转 (Yaw / Pitch)
      const rotX = s.x * cosY - s.z * sinY
      const rotZ = s.x * sinY + s.z * cosY
      const rotY = s.y * cosP - rotZ * sinP
      const finalZ = s.y * sinP + rotZ * cosP

      // 视锥近平面裁剪
      const dist = fov + finalZ
      if (dist <= 20) continue

      // 透视投影
      const scale = fov / dist
      const screenX = centerX + rotX * scale
      const screenY = centerY + rotY * scale

      // 屏幕外快速裁剪
      if (screenX < -50 || screenX > w + 50 || screenY < -50 || screenY > h + 50) continue

      // 3. 底图色彩蕴染 (Chroma Infusion): 恒星光芒深度融合所在投影位置的壁纸颜色
      const sampled = chromaField.sampleColor(screenX, screenY, w, h)
      // 融合钻石耀白与壁纸底色 (85% 底色 + 15% 耀白，使色彩浓郁且剔透)
      s.spectralR = Math.round(sampled.r * 0.65 + 255 * 0.35)
      s.spectralG = Math.round(sampled.g * 0.65 + 255 * 0.35)
      s.spectralB = Math.round(sampled.b * 0.65 + 255 * 0.35)

      // 4. 闪烁与景深衰减
      s.twinklePhase += s.twinkleSpeed
      const twinkle = Math.sin(s.twinklePhase) * 0.35 + 0.65
      const depthAlpha = Math.max(0.15, Math.min(1.0, scale * 1.1)) * s.baseBrightness * twinkle
      const currentRadius = Math.max(0.6, s.size * scale)

      const r = s.spectralR, g = s.spectralG, b = s.spectralB

      // 5. 绘制恒星光核与光晕
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${depthAlpha})`
      ctx.beginPath()
      ctx.arc(screenX, screenY, currentRadius, 0, Math.PI * 2)
      ctx.fill()

      // 6. 亮星十字衍射光芒 (Diffraction Spikes)
      if (s.hasDiffraction && depthAlpha > 0.45 && currentRadius > 1.2) {
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${depthAlpha * 0.65})`
        ctx.lineWidth = 0.8
        const spikeLen = currentRadius * 5.5
        const ang = s.spikeAngle + time * 0.05
        const cosA = Math.cos(ang), sinA = Math.sin(ang)

        ctx.beginPath()
        // 主轴
        ctx.moveTo(screenX - cosA * spikeLen, screenY - sinA * spikeLen)
        ctx.lineTo(screenX + cosA * spikeLen, screenY + sinA * spikeLen)
        // 垂轴
        ctx.moveTo(screenX + sinA * spikeLen, screenY - cosA * spikeLen)
        ctx.lineTo(screenX - sinA * spikeLen, screenY + cosA * spikeLen)
        ctx.stroke()
      }
    }

    ctx.restore()
  }

  public applyGravitationalPull(
    cursorX: number,
    cursorY: number,
    w: number,
    h: number,
    power: number
  ) {
    const centerX = w * 0.5
    const centerY = h * 0.5
    const targetX = cursorX - centerX
    const targetY = cursorY - centerY

    for (const s of this.stars) {
      const dx = targetX - s.x
      const dy = targetY - s.y
      const dist = Math.sqrt(dx * dx + dy * dy)
      if (dist < 320 && dist > 15) {
        const factor = (1 - dist / 320) * power
        // 径向吸积力 + 切向旋臂涡旋力
        s.vx += (dx / dist) * factor * 0.28 - (dy / dist) * factor * 0.38
        s.vy += (dy / dist) * factor * 0.28 + (dx / dist) * factor * 0.38
      }
    }
  }
}
