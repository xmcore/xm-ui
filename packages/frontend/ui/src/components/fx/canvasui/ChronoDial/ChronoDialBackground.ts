/**
 * @file ChronoDialBackground.ts
 * @description 时空星盘底图渲染器：3D倾斜轨道星尘与精密钟表/天文仪规微米游丝刻度环
 * 严格遵循单文件 ≤ 300 行死锁红线与无外部依赖标准
 */

import type { DialParticle } from './ChronoDialTypes'

/** 绘制 3D 倾斜轨道时空星尘流 */
export function drawCelestialStardust(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  particles: DialParticle[],
  isCutting: boolean
) {
  for (const p of particles) {
    p.angle += p.speed * (isCutting ? 3.5 : 1)
    const px = cx + Math.cos(p.angle) * p.radius
    const py = cy + Math.sin(p.angle) * p.radius * (1 - Math.abs(p.tilt) * 0.45)
    ctx.beginPath()
    ctx.arc(px, py, p.size * (isCutting ? 1.6 : 1), 0, Math.PI * 2)
    ctx.fillStyle = p.color
    ctx.globalAlpha = p.alpha
    ctx.shadowColor = p.color
    ctx.shadowBlur = 6
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.globalAlpha = 1
  }
}

/** 绘制多重精密微刻度游标环 (类似高级机械计时码表与天文仪规) */
export function drawPrecisionDialGauge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  duration: number = 60,
  primaryColor: string = '#2563eb'
) {
  ctx.save()
  // 1. 最外层游丝微米基准圆环
  ctx.beginPath()
  ctx.arc(cx, cy, r + 24, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.4)'
  ctx.lineWidth = 0.75
  ctx.stroke()

  // 2. 内部同心辅助虚线导轨
  ctx.beginPath()
  ctx.setLineDash([3, 6])
  ctx.arc(cx, cy, r - 14, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.65)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.setLineDash([])

  // 3. 120 细分精密游标微刻度线
  const totalTicks = 120
  for (let i = 0; i < totalTicks; i++) {
    const a = -Math.PI / 2 + (i / totalTicks) * Math.PI * 2
    const isMajor = i % 10 === 0
    const isMedium = i % 5 === 0 && !isMajor
    const len = isMajor ? 10 : isMedium ? 6 : 3
    const outer = r + (isMajor ? 12 : isMedium ? 8 : 5)
    const inner = outer - len

    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner)
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer)
    ctx.strokeStyle = isMajor
      ? 'rgba(59, 130, 246, 0.85)'
      : isMedium
      ? 'rgba(148, 163, 184, 0.75)'
      : 'rgba(203, 213, 225, 0.45)'
    ctx.lineWidth = isMajor ? 1.5 : 0.75
    ctx.stroke()

    // 主刻度端点微小星棱晶体
    if (isMajor) {
      ctx.beginPath()
      ctx.arc(cx + Math.cos(a) * (outer + 3), cy + Math.sin(a) * (outer + 3), 1.5, 0, Math.PI * 2)
      ctx.fillStyle = '#3b82f6'
      ctx.fill()
    }
  }

  // 4. 每个刻度下方高清晰、肉眼立判的时间标尺数值 (加粗 11px 极清显示 + 强对比高斯阴影)
  ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const majorCount = 12
  const textR = r - 18
  for (let k = 0; k < majorCount; k++) {
    const a = -Math.PI / 2 + (k / majorCount) * Math.PI * 2
    const tx = cx + Math.cos(a) * textR
    const ty = cy + Math.sin(a) * textR
    const sec = (k / majorCount) * duration
    let label = ''
    if (duration <= 12) {
      label = `${sec.toFixed(1)}s`
    } else {
      const m = Math.floor(sec / 60)
      const s = Math.floor(sec % 60)
      label = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
    }

    const isPrime = k === 0 || k === 6
    ctx.save()
    ctx.lineWidth = 3
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.strokeText(label, tx, ty)
    ctx.fillStyle = isPrime ? (primaryColor || '#2563eb') : '#0f172a'
    ctx.fillText(label, tx, ty)
    ctx.restore()
  }

  ctx.restore()
}
