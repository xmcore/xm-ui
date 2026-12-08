/**
 * 幻境灵壁 - 四季之树 专用艺术渲染器
 * 核心：四联画视窗分割 + 贯穿古木主干 + 四季色彩突变与专属粒子天气
 * 遵循规范：单文件 < 300 行死锁红线、零 Emoji
 */
import { SeasonPanel, SeasonalParticle, SEASONS_CONFIG } from './seasonsTreeTypes'

export function drawSeasonPanelsBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  hoveredSeason: string | null
) {
  // 画布底色纯净白框（画廊画框质感）
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)

  const marginX = w * 0.05
  const marginY = h * 0.02
  const panelW = w - marginX * 2
  const gapY = h * 0.015
  const totalGaps = gapY * 3
  const availableH = h - marginY * 2 - totalGaps
  const panelH = availableH / 4

  for (let i = 0; i < SEASONS_CONFIG.length; i++) {
    const s = SEASONS_CONFIG[i]
    const py = marginY + i * (panelH + gapY)
    const isHovered = hoveredSeason === s.key

    ctx.save()
    // 视窗圆角剪裁与微阴影
    ctx.beginPath()
    ctx.roundRect(marginX, py, panelW, panelH, 6)
    ctx.clip()

    // 天空渐变
    const skyGrad = ctx.createLinearGradient(marginX, py, marginX, py + panelH)
    skyGrad.addColorStop(0, s.skyGradient[0])
    skyGrad.addColorStop(0.5, s.skyGradient[1])
    skyGrad.addColorStop(1, s.skyGradient[2])
    ctx.fillStyle = skyGrad
    ctx.fillRect(marginX, py, panelW, panelH)

    // 悬停高光流光
    if (isHovered) {
      ctx.fillStyle = s.ambientColor
      ctx.fillRect(marginX, py, panelW, panelH)
    }

    ctx.restore()
  }
}

export function drawTraversingTreeTrunk(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pulseY: number
) {
  ctx.save()
  // 仰视虬曲古木脊线（穿梭四联画）
  const spine = [
    { x: w * 0.48, y: h * 0.98, t: Math.min(w * 0.09, 56) },
    { x: w * 0.42, y: h * 0.82, t: Math.min(w * 0.075, 46) },
    { x: w * 0.38, y: h * 0.65, t: Math.min(w * 0.065, 38) },
    { x: w * 0.45, y: h * 0.52, t: Math.min(w * 0.055, 32) },
    { x: w * 0.52, y: h * 0.38, t: Math.min(w * 0.045, 26) },
    { x: w * 0.44, y: h * 0.22, t: Math.min(w * 0.038, 20) },
    { x: w * 0.50, y: h * 0.06, t: Math.min(w * 0.028, 14) },
  ]

  // 绘制树干
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  // 底层树皮暗影
  ctx.strokeStyle = '#29180c'
  for (let i = 0; i < spine.length - 1; i++) {
    ctx.lineWidth = spine[i].t
    ctx.beginPath()
    ctx.moveTo(spine[i].x, spine[i].y)
    ctx.lineTo(spine[i + 1].x, spine[i + 1].y)
    ctx.stroke()
  }

  // 表层皲裂高光木纹
  ctx.strokeStyle = '#5c3a21'
  for (let i = 0; i < spine.length - 1; i++) {
    ctx.lineWidth = spine[i].t * 0.65
    ctx.beginPath()
    ctx.moveTo(spine[i].x - 2, spine[i].y)
    ctx.lineTo(spine[i + 1].x - 2, spine[i + 1].y)
    ctx.stroke()
  }

  // 脉冲能量光纹（点击触发生命能量沿树干流淌）
  if (pulseY > 0 && pulseY < h) {
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.arc(w * 0.45, pulseY, 24, 0, Math.PI * 2)
    ctx.stroke()
  }

  ctx.restore()
}

export function drawSeasonCanopies(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number
) {
  const marginX = w * 0.05
  const marginY = h * 0.02
  const panelW = w - marginX * 2
  const gapY = h * 0.015
  const panelH = (h - marginY * 2 - gapY * 3) / 4

  for (let i = 0; i < SEASONS_CONFIG.length; i++) {
    const s = SEASONS_CONFIG[i]
    const py = marginY + i * (panelH + gapY)

    ctx.save()
    ctx.beginPath()
    ctx.roundRect(marginX, py, panelW, panelH, 6)
    ctx.clip()

    // 树冠簇位置
    const clusterCount = 14
    for (let c = 0; c < clusterCount; c++) {
      const cx = marginX + (c / (clusterCount - 1)) * panelW
      const cy = py + panelH * 0.35 + Math.sin(c * 1.5 + i) * (panelH * 0.25)
      const rad = panelH * (0.35 + (c % 3) * 0.1)

      const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, rad)
      grad.addColorStop(0, s.leafPalette.highlight)
      grad.addColorStop(0.5, s.leafPalette.tip)
      grad.addColorStop(1, s.leafPalette.base)
      ctx.fillStyle = grad

      // 树冠群微风呼吸感
      ctx.beginPath()
      ctx.arc(cx, cy, rad + Math.sin(time * 0.02 + c) * 3, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.restore()
  }
}

export function drawSeasonalParticles(
  ctx: CanvasRenderingContext2D,
  particles: SeasonalParticle[]
) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    ctx.save()
    ctx.translate(p.x, p.y)
    ctx.rotate(p.rotation)
    ctx.globalAlpha = p.opacity

    switch (p.season) {
      case 'summer': // 鲜绿柳叶
        ctx.fillStyle = '#86efac'
        ctx.beginPath()
        ctx.ellipse(0, 0, 7 * p.scale, 3 * p.scale, 0, 0, Math.PI * 2)
        ctx.fill()
        break
      case 'spring': // 粉红樱花瓣
        ctx.fillStyle = '#fbcfe8'
        ctx.beginPath()
        ctx.ellipse(0, 0, 6 * p.scale, 4 * p.scale, 0, 0, Math.PI * 2)
        ctx.fill()
        break
      case 'autumn': // 金黄银杏叶
        ctx.fillStyle = '#fef08a'
        ctx.beginPath()
        ctx.arc(0, 0, 5 * p.scale, 0, Math.PI, true)
        ctx.fill()
        break
      case 'winter': // 纯白雪花冰晶
      default:
        ctx.fillStyle = '#ffffff'
        ctx.beginPath()
        ctx.arc(0, 0, 3 * p.scale, 0, Math.PI * 2)
        ctx.fill()
        break
    }
    ctx.restore()
  }
}
