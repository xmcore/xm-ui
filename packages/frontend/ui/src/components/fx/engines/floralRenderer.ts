/**
 * 花境流光 (Floral Radiance) - 花卉与唯美光影渲染流水线
 * 遵循规范：纯净渲染、高帧率优化、零 Emoji、单文件 < 300 行
 */
import { FlowerInstance } from './floralTypes'

export interface LightSource {
  x: number
  y: number
  radius: number
  intensity: number
  color: string
}

export function drawFlower(
  ctx: CanvasRenderingContext2D,
  f: FlowerInstance,
  lights: LightSource[]
) {
  const { x, y, scale, rotation, petalCount, palette, layer } = f

  // 1. 计算所有漫游光源对该花的综合照射亮度与阴影偏移
  let maxIllumination = 0.15
  let shadowDx = 2 * scale
  let shadowDy = 4 * scale

  for (let i = 0; i < lights.length; i++) {
    const l = lights[i]
    const dx = f.x - l.x
    const dy = f.y - l.y
    const dist = Math.hypot(dx, dy)
    if (dist < l.radius) {
      const factor = (1 - dist / l.radius) * l.intensity
      if (factor > maxIllumination) {
        maxIllumination = factor
        // 光源背向投影
        const invDist = 1 / (dist || 1)
        shadowDx = (dx * invDist) * 6 * scale * factor
        shadowDy = (dy * invDist) * 6 * scale * factor
      }
    }
  }

  // 远景微暗且小，近景高亮且饱满
  const layerAlpha = layer === 0 ? 0.45 : layer === 1 ? 0.85 : 1.0
  const totalAlpha = Math.min(1.0, layerAlpha * (0.6 + maxIllumination * 0.8))

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation + f.currentSway)

  // 2. 绘制微弱柔化立体阴影
  ctx.save()
  ctx.translate(shadowDx, shadowDy)
  ctx.fillStyle = palette.shadow
  ctx.beginPath()
  ctx.arc(0, 0, 14 * scale, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()

  // 3. 绘制层叠花瓣
  const petalLength = (layer === 0 ? 12 : layer === 1 ? 16 : 22) * scale
  const petalWidth = petalLength * 0.58

  ctx.globalAlpha = totalAlpha

  for (let p = 0; p < petalCount; p++) {
    const angle = (p / petalCount) * Math.PI * 2
    ctx.save()
    ctx.rotate(angle)

    const grad = ctx.createLinearGradient(0, 0, 0, -petalLength)
    grad.addColorStop(0, palette.petalBase)
    grad.addColorStop(0.7, palette.petalTip)
    grad.addColorStop(1, maxIllumination > 0.4 ? '#ffffff' : palette.petalTip)

    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-petalWidth, -petalLength * 0.35, -petalWidth * 0.8, -petalLength, 0, -petalLength)
    ctx.bezierCurveTo(petalWidth * 0.8, -petalLength, petalWidth, -petalLength * 0.35, 0, 0)
    ctx.fill()

    ctx.restore()
  }

  // 4. 如果处于强光照射下，叠加花瓣外发光 Bloom
  if (maxIllumination > 0.45) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.fillStyle = palette.glow
    ctx.globalAlpha = (maxIllumination - 0.45) * 0.7
    ctx.beginPath()
    ctx.arc(0, 0, petalLength * 1.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // 5. 绘制花蕊核心与金色点阵花粉
  ctx.save()
  ctx.fillStyle = palette.center
  ctx.beginPath()
  ctx.arc(0, 0, 4.5 * scale, 0, Math.PI * 2)
  ctx.fill()

  // 明亮点缀花粉
  ctx.fillStyle = palette.pistil
  const pistilCount = 5
  for (let i = 0; i < pistilCount; i++) {
    const pa = (i / pistilCount) * Math.PI * 2
    const pr = 2.4 * scale
    ctx.beginPath()
    ctx.arc(Math.cos(pa) * pr, Math.sin(pa) * pr, 0.9 * scale, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()

  ctx.restore()
}

/**
 * 绘制抖音爆款治愈金句诗词排版图层
 */
export function drawFloralPoetry(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  titleText: string,
  subText: string
) {
  if (!titleText && !subText) return
  ctx.save()
  const isCompact = w < 640
  const marginX = isCompact ? 24 : 48
  const bottomY = h - (isCompact ? 40 : 64)

  ctx.textAlign = 'left'
  ctx.textBaseline = 'bottom'

  // 主文案
  if (titleText) {
    ctx.font = isCompact
      ? '600 17px "PingFang SC", "Microsoft YaHei", sans-serif'
      : '600 24px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)'
    ctx.shadowBlur = 8
    ctx.fillText(titleText, marginX, bottomY - (isCompact ? 24 : 32))
  }

  // 副文案 / 治愈标签
  if (subText) {
    ctx.font = isCompact
      ? '400 12px "PingFang SC", "Microsoft YaHei", sans-serif'
      : '400 14px "PingFang SC", "Microsoft YaHei", sans-serif'
    ctx.fillStyle = 'rgba(254, 240, 138, 0.85)' // 微光淡黄
    ctx.shadowBlur = 6
    ctx.fillText(subText, marginX, bottomY)
  }

  ctx.restore()
}
