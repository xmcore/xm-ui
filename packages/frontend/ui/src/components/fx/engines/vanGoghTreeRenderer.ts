/**
 * 幻境灵壁 - 梵高之树 专用艺术渲染器
 * 核心：梵高星月夜级厚涂笔触螺旋 + 仰望巨木苍穹透视 + 瓦檐古韵与丁达尔光线
 * 遵循规范：单文件 < 300 行死锁红线、零 Emoji
 */
import type { VanGoghSpiralNode, TreeBranch, SwirlLeafParticle, AmbientFloatingLeaf } from './vanGoghTreeTypes'
export function drawVanGoghSky(ctx: CanvasRenderingContext2D, w: number, h: number, imgEl: HTMLImageElement | null, time: number) {
  // 1. 仰望苍穹：底色为透视通透天蓝与逆光白，边缘是略深的天青碧色 (1:1 还原截图蓝天白云)
  const skyGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 30, w * 0.5, h * 0.45, Math.max(w, h) * 0.8)
  skyGrad.addColorStop(0, '#f0fdf4')
  skyGrad.addColorStop(0.2, '#e0f2fe')
  skyGrad.addColorStop(0.5, '#7dd3fc')
  skyGrad.addColorStop(0.85, '#38bdf8')
  skyGrad.addColorStop(1, '#0284c7')
  ctx.fillStyle = skyGrad
  ctx.fillRect(0, 0, w, h)

  // 2. 若存在外部底图，以柔光半透方式融入背景
  if (imgEl && imgEl.naturalWidth > 0) {
    ctx.save()
    ctx.globalAlpha = 0.28
    const iw = imgEl.naturalWidth
    const ih = imgEl.naturalHeight
    const scale = Math.max(w / iw, h / ih)
    const dw = iw * scale
    const dh = ih * scale
    const dx = (w - dw) * 0.5
    const dy = (h - dh) * 0.5
    ctx.drawImage(imgEl, dx, dy, dw, dh)
    ctx.restore()
  }

  // 3. 丁达尔神光微茫 (God Rays)
  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  const rayCount = 10
  for (let r = 0; r < rayCount; r++) {
    const rayAngle = (r / rayCount) * Math.PI * 2 + Math.sin(time * 0.005 + r) * 0.08
    const rayGrad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.45, w * 0.7)
    rayGrad.addColorStop(0, 'rgba(254, 240, 138, 0.25)')
    rayGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.06)')
    rayGrad.addColorStop(1, 'rgba(254, 240, 138, 0)')
    ctx.fillStyle = rayGrad
    ctx.beginPath()
    ctx.moveTo(w * 0.5, h * 0.45)
    ctx.arc(w * 0.5, h * 0.45, w * 0.75, rayAngle - 0.14, rayAngle + 0.14)
    ctx.closePath()
    ctx.fill()
  }
  ctx.restore()
}
export function drawTrunkAndBranches(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  branches: TreeBranch[],
  tiltX: number
) {
  // 1. 枝桠先画（处于中层与底层）
  for (let i = 0; i < branches.length; i++) {
    const b = branches[i]
    ctx.save()
    ctx.strokeStyle = b.color
    ctx.lineWidth = b.thickness
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(b.startX + tiltX * 0.3, b.startY)
    ctx.bezierCurveTo(b.cp1X + tiltX * 0.5, b.cp1Y, b.cp2X + tiltX * 0.7, b.cp2Y, b.endX, b.endY)
    ctx.stroke()
    ctx.restore()
  }

  // 2. 仰视巨木主干：底部粗阔顶天立地，向上收束延展入漩涡苍穹
  ctx.save()
  const trunkBaseX = w * 0.5 + tiltX * 0.2
  const trunkBaseY = h
  const trunkTopX = w * 0.5 + tiltX * 0.6
  const trunkTopY = h * 0.46

  const trunkGrad = ctx.createLinearGradient(trunkBaseX - 100, trunkBaseY, trunkBaseX + 100, trunkBaseY)
  trunkGrad.addColorStop(0, '#1c1917')
  trunkGrad.addColorStop(0.2, '#451a03')
  trunkGrad.addColorStop(0.5, '#78350f')
  trunkGrad.addColorStop(0.8, '#451a03')
  trunkGrad.addColorStop(1, '#1c1917')

  ctx.fillStyle = trunkGrad
  ctx.beginPath()
  const baseHalfWidth = Math.min(w * 0.16, 120)
  const topHalfWidth = Math.min(w * 0.05, 38)
  ctx.moveTo(trunkBaseX - baseHalfWidth, trunkBaseY)
  ctx.bezierCurveTo(
    trunkBaseX - baseHalfWidth * 0.7,
    h * 0.75,
    trunkTopX - topHalfWidth * 1.5,
    h * 0.58,
    trunkTopX - topHalfWidth,
    trunkTopY
  )
  ctx.lineTo(trunkTopX + topHalfWidth, trunkTopY)
  ctx.bezierCurveTo(
    trunkTopX + topHalfWidth * 1.5,
    h * 0.58,
    trunkBaseX + baseHalfWidth * 0.7,
    h * 0.75,
    trunkBaseX + baseHalfWidth,
    trunkBaseY
  )
  ctx.closePath()
  ctx.fill()

  // 树皮苍劲皲裂纹理（梵高表现主义粗犷笔触）
  ctx.strokeStyle = '#29180c'
  ctx.lineWidth = 3
  for (let l = -3; l <= 3; l++) {
    ctx.beginPath()
    const xOffset = l * (baseHalfWidth * 0.24)
    ctx.moveTo(trunkBaseX + xOffset, trunkBaseY)
    ctx.quadraticCurveTo(
      trunkBaseX + xOffset * 0.7 + (l % 2 === 0 ? 8 : -8),
      h * 0.7,
      trunkTopX + (l * topHalfWidth * 0.28),
      trunkTopY
    )
    ctx.stroke()
  }

  // 树干高光斑驳微光
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.45)'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(trunkBaseX + 6, trunkBaseY)
  ctx.quadraticCurveTo(trunkBaseX + 12, h * 0.7, trunkTopX + 4, trunkTopY)
  ctx.stroke()
  ctx.restore()

  // 3. 底部青砖黛瓦 / 古建飞檐剪影（对应截图中底部中式屋檐石墙）
  drawEavesSilhouette(ctx, w, h)
}

function drawEavesSilhouette(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.save()
  ctx.fillStyle = '#0f172a'
  const eaveH = Math.min(h * 0.055, 38)
  ctx.beginPath()
  ctx.moveTo(0, h)
  ctx.lineTo(0, h - eaveH * 0.7)
  const tileCount = Math.floor(w / 28)
  for (let t = 0; t <= tileCount; t++) {
    const tx = (t / tileCount) * w
    const ty = h - eaveH * 0.8 + Math.sin(t * 1.2) * 4
    ctx.lineTo(tx, ty)
  }
  ctx.lineTo(w, h - eaveH * 0.7)
  ctx.lineTo(w, h)
  ctx.closePath()
  ctx.fill()

  // 瓦楞凸纹
  ctx.strokeStyle = '#334155'
  ctx.lineWidth = 1.5
  for (let t = 0; t <= tileCount; t++) {
    const tx = (t / tileCount) * w
    ctx.beginPath()
    ctx.moveTo(tx, h - eaveH * 0.8)
    ctx.lineTo(tx, h)
    ctx.stroke()
  }
  ctx.restore()
}
export function drawVanGoghSpiral(
  ctx: CanvasRenderingContext2D,
  node: VanGoghSpiralNode
) {
  const { x, y, radius, rotation, arms, strokeWidth, primaryColor, secondaryColor, accentColor } = node

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(rotation)

  // 1. 漩涡底层光晕
  const safeVR = Math.max(0.5, radius)
  const glow = ctx.createRadialGradient(0, 0, safeVR * 0.1, 0, 0, safeVR)
  glow.addColorStop(0, accentColor)
  glow.addColorStop(0.5, primaryColor)
  glow.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(0, 0, radius, 0, Math.PI * 2)
  ctx.fill()

  // 2. 梵高标志性阿基米德/对数厚涂笔触旋臂 (Impasto Spiral Arms)
  const maxTheta = Math.PI * 5.2
  const steps = 48

  for (let a = 0; a < arms; a++) {
    const armOffset = (a / arms) * Math.PI * 2

    // 阴影笔触
    ctx.strokeStyle = secondaryColor
    ctx.lineWidth = strokeWidth * 1.25
    ctx.lineCap = 'round'
    ctx.beginPath()
    for (let s = 2; s <= steps; s++) {
      const t = (s / steps) * maxTheta
      const r = (t / maxTheta) * radius
      const px = Math.cos(t + armOffset) * r
      const py = Math.sin(t + armOffset) * r
      if (s === 2) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()

    // 主亮色油画笔触
    ctx.strokeStyle = primaryColor
    ctx.lineWidth = strokeWidth * 0.85
    ctx.beginPath()
    for (let s = 3; s <= steps; s++) {
      const t = (s / steps) * maxTheta
      const r = (t / maxTheta) * radius
      const px = Math.cos(t + armOffset + 0.05) * r
      const py = Math.sin(t + armOffset + 0.05) * r
      if (s === 3) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()

    // 高光断续金线笔触（Van Gogh 金黄跳跃笔触）
    ctx.strokeStyle = accentColor
    ctx.lineWidth = Math.max(1.2, strokeWidth * 0.38)
    ctx.beginPath()
    for (let s = 6; s <= steps; s += 2) {
      const t = (s / steps) * maxTheta
      const r = (t / maxTheta) * radius
      const px = Math.cos(t + armOffset + 0.1) * r
      const py = Math.sin(t + armOffset + 0.1) * r
      if (s === 6) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
  }

  // 漩涡眼金绿核心
  ctx.fillStyle = accentColor
  ctx.beginPath()
  ctx.arc(0, 0, Math.max(3, strokeWidth * 0.7), 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}
export function drawLeafParticles(
  ctx: CanvasRenderingContext2D,
  particles: SwirlLeafParticle[],
  nodes: VanGoghSpiralNode[]
) {
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i]
    const node = nodes[p.nodeIndex]
    if (!node) continue

    const currentAngle = p.angle + node.rotation
    const px = node.x + Math.cos(currentAngle) * p.dist
    const py = node.y + Math.sin(currentAngle) * p.dist

    ctx.save()
    ctx.translate(px, py)
    ctx.rotate(currentAngle + Math.PI * 0.5)
    ctx.globalAlpha = p.opacity
    ctx.fillStyle = p.color

    // 柳叶/橄榄叶状优雅叶瓣
    ctx.beginPath()
    ctx.ellipse(0, 0, p.size * 1.8, p.size * 0.7, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}
export function drawAmbientLeaves(
  ctx: CanvasRenderingContext2D,
  leaves: AmbientFloatingLeaf[]
) {
  for (let i = 0; i < leaves.length; i++) {
    const l = leaves[i]
    ctx.save()
    ctx.translate(l.x, l.y)
    ctx.rotate(l.rotation)
    ctx.globalAlpha = l.opacity
    ctx.fillStyle = l.color
    ctx.beginPath()
    ctx.ellipse(0, 0, l.size * 2, l.size * 0.8, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}
