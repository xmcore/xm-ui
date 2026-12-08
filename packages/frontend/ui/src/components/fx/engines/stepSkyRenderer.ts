/**
 * 幻境灵壁 - 步履星穹 专用艺术渲染器
 * 核心：完整超清壁纸底座 + 3D 深度星海 + 踏星足迹星环 + 星座连线织网 + 动态流星尾迹 + 迸发星尘
 * 遵循规范：单文件 < 300 行死锁红线、零 Emoji
 */
import { CosmicStar, StepRipple, StardustParticle, ShootingStar, Point2D } from './stepSkyTypes'

/** 绘制底图与深空星云微辉映 */
export function drawCosmicBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  bgImg: HTMLImageElement | null,
  mouse: Point2D
) {
  if (bgImg && bgImg.naturalWidth > 0) {
    // 等比 Cover 填充
    const imgRatio = bgImg.naturalWidth / bgImg.naturalHeight
    const canvasRatio = w / h
    let dw = w
    let dh = h
    let dx = 0
    let dy = 0

    if (canvasRatio > imgRatio) {
      dh = w / imgRatio
      dy = (h - dh) * 0.5
    } else {
      dw = h * imgRatio
      dx = (w - dw) * 0.5
    }

    ctx.drawImage(bgImg, dx, dy, dw, dh)

    // 叠加微弱深空星云暗角与冷色调氛围，增强星辰对比度
    const vignette = ctx.createRadialGradient(
      mouse.x > 0 ? mouse.x : w * 0.5,
      mouse.y > 0 ? mouse.y : h * 0.5,
      Math.min(w, h) * 0.2,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.8
    )
    vignette.addColorStop(0, 'rgba(15, 23, 42, 0.15)')
    vignette.addColorStop(0.7, 'rgba(10, 15, 30, 0.45)')
    vignette.addColorStop(1, 'rgba(2, 6, 23, 0.75)')
    ctx.fillStyle = vignette
    ctx.fillRect(0, 0, w, h)
  } else {
    // 无图片时的深邃宇宙夜空
    const skyGrad = ctx.createRadialGradient(w * 0.5, h * 0.4, 50, w * 0.5, h * 0.5, Math.max(w, h) * 0.8)
    skyGrad.addColorStop(0, '#1e1b4b')
    skyGrad.addColorStop(0.4, '#0f172a')
    skyGrad.addColorStop(1, '#020617')
    ctx.fillStyle = skyGrad
    ctx.fillRect(0, 0, w, h)
  }
}

/** 绘制星座连线织网 */
export function drawConstellations(
  ctx: CanvasRenderingContext2D,
  stars: CosmicStar[],
  mouse: Point2D,
  connectionDistance: number
) {
  ctx.save()
  const mouseRange = 180

  for (let i = 0; i < stars.length; i++) {
    const s1 = stars[i]
    // 只在靠近鼠标步履区域的星辰间构建星座网络
    const dMouse = Math.hypot(s1.x - mouse.x, s1.y - mouse.y)
    if (dMouse > mouseRange) continue

    for (let j = i + 1; j < stars.length; j++) {
      const s2 = stars[j]
      const dist = Math.hypot(s1.x - s2.x, s1.y - s2.y)

      if (dist < connectionDistance) {
        const lineAlpha = (1 - dist / connectionDistance) * (1 - dMouse / mouseRange) * 0.6
        ctx.strokeStyle = `rgba(186, 230, 253, ${lineAlpha})`
        ctx.lineWidth = 0.8
        ctx.beginPath()
        ctx.moveTo(s1.x, s1.y)
        ctx.lineTo(s2.x, s2.y)
        ctx.stroke()
      }
    }

    // 鼠标与临近星辰之间的引力星束
    if (dMouse < mouseRange * 0.7) {
      const tetherAlpha = (1 - dMouse / (mouseRange * 0.7)) * 0.4
      ctx.strokeStyle = `rgba(254, 240, 138, ${tetherAlpha})`
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(mouse.x, mouse.y)
      ctx.lineTo(s1.x, s1.y)
      ctx.stroke()
    }
  }
  ctx.restore()
}

/** 绘制深空星辰 */
export function drawStars(ctx: CanvasRenderingContext2D, stars: CosmicStar[]) {
  ctx.save()
  for (let i = 0; i < stars.length; i++) {
    const s = stars[i]
    if (s.alpha <= 0.01) continue

    ctx.fillStyle = s.color
    ctx.globalAlpha = s.alpha
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2)
    ctx.fill()

    // 发光脉冲星的 4 芒星耀斑 (Cross Flare)
    if (s.flare && s.alpha > 0.4) {
      const flareLen = s.size * 3.5
      ctx.strokeStyle = s.color
      ctx.lineWidth = 0.6
      ctx.beginPath()
      ctx.moveTo(s.x - flareLen, s.y)
      ctx.lineTo(s.x + flareLen, s.y)
      ctx.moveTo(s.x, s.y - flareLen)
      ctx.lineTo(s.x, s.y + flareLen)
      ctx.stroke()
    }
  }
  ctx.restore()
}

/** 绘制流星划过尾迹 */
export function drawShootingStars(ctx: CanvasRenderingContext2D, meteors: ShootingStar[]) {
  ctx.save()
  for (let i = 0; i < meteors.length; i++) {
    const m = meteors[i]
    if (m.alpha <= 0.01) continue

    const tailX = m.x - (m.vx / Math.hypot(m.vx, m.vy)) * m.length
    const tailY = m.y - (m.vy / Math.hypot(m.vx, m.vy)) * m.length

    const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y)
    grad.addColorStop(0, 'rgba(255, 255, 255, 0)')
    grad.addColorStop(1, m.color)

    ctx.strokeStyle = grad
    ctx.lineWidth = 1.8
    ctx.globalAlpha = m.alpha
    ctx.beginPath()
    ctx.moveTo(tailX, tailY)
    ctx.lineTo(m.x, m.y)
    ctx.stroke()

    // 流行头部强光点
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(m.x, m.y, 2, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}

/** 绘制步履星环涟漪 */
export function drawStepRipples(ctx: CanvasRenderingContext2D, ripples: StepRipple[]) {
  ctx.save()
  for (let i = 0; i < ripples.length; i++) {
    const r = ripples[i]
    if (r.alpha <= 0.01) continue

    ctx.save()
    ctx.globalAlpha = r.alpha
    // 外层主光环
    ctx.strokeStyle = r.color
    ctx.lineWidth = r.width
    ctx.beginPath()
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
    ctx.stroke()

    // 内层同心微弱次光环
    if (r.radius > 12) {
      ctx.globalAlpha = r.alpha * 0.4
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(r.x, r.y, r.radius * 0.65, 0, Math.PI * 2)
      ctx.stroke()
    }
    ctx.restore()
  }
  ctx.restore()
}

/** 绘制步履踏星喷涌的星尘粒子 */
export function drawStardust(ctx: CanvasRenderingContext2D, dusts: StardustParticle[]) {
  ctx.save()
  for (let i = 0; i < dusts.length; i++) {
    const d = dusts[i]
    if (d.alpha <= 0.01) continue

    ctx.globalAlpha = d.alpha
    ctx.fillStyle = d.color
    ctx.beginPath()
    ctx.arc(d.x, d.y, d.size, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.restore()
}
