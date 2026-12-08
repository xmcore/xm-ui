/**
 * @file ChronoDialRenderers.ts
 * @description 时空星盘 (Chrono-Dial) 60FPS 极坐标光刃纯图形精密仪规绘制原语
 * 包含双轨等离子导轨、高能游标卡爪光刃、激光扫描指针与关键帧脉冲星标
 * 严格遵循单文件 ≤ 300 行死锁红线与无外部依赖标准
 */

import { type PhotonPulse, timeToDialAngle } from './ChronoDialTypes'

/** 绘制双轨光子等离子选区导轨 (带流光脉冲与能量呼吸) */
export function drawDualRailPlasmaArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sAngle: number,
  eAngle: number,
  primaryColor: string,
  pulses: PhotonPulse[]
) {
  ctx.save()
  const arcLen = eAngle >= sAngle ? eAngle - sAngle : Math.PI * 2 - (sAngle - eAngle)
  const endA = sAngle + arcLen

  // 1. 导轨能量槽底色 (半透明弥散能量带)
  ctx.beginPath()
  ctx.arc(cx, cy, r, sAngle, endA, false)
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.08)'
  ctx.lineWidth = 14
  ctx.stroke()

  // 2. 双轨光子外轨 (天青极光蓝)
  ctx.beginPath()
  ctx.arc(cx, cy, r + 6, sAngle, endA, false)
  ctx.strokeStyle = '#38bdf8'
  ctx.lineWidth = 1.5
  ctx.shadowColor = '#38bdf8'
  ctx.shadowBlur = 8
  ctx.stroke()

  // 3. 双轨光子内轨 (深邃星码蓝)
  ctx.beginPath()
  ctx.arc(cx, cy, r - 6, sAngle, endA, false)
  ctx.strokeStyle = primaryColor
  ctx.lineWidth = 1.5
  ctx.shadowColor = primaryColor
  ctx.shadowBlur = 8
  ctx.stroke()
  ctx.shadowBlur = 0

  // 4. 在双轨槽内穿梭的等离子光量子脉冲
  for (const pulse of pulses) {
    pulse.progress = (pulse.progress + pulse.speed) % 1
    const pAngle = sAngle + arcLen * pulse.progress
    const px = cx + Math.cos(pAngle) * r
    const py = cy + Math.sin(pAngle) * r

    ctx.beginPath()
    ctx.arc(px, py, pulse.size, 0, Math.PI * 2)
    ctx.fillStyle = '#67e8f9'
    ctx.shadowColor = '#38bdf8'
    ctx.shadowBlur = 10
    ctx.globalAlpha = pulse.alpha
    ctx.fill()
    ctx.shadowBlur = 0
    ctx.globalAlpha = 1
  }

  ctx.restore()
}

/** 绘制纯图形高能游标卡爪双刃 (去除任何文字卡片与标签，纯几何光效) */
export function drawVernierCaliper(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  angle: number,
  type: 'start' | 'end',
  color: string,
  isHovered: boolean
) {
  const hx = cx + Math.cos(angle) * r
  const hy = cy + Math.sin(angle) * r
  const now = Date.now() / 300
  const pulse = Math.sin(now) * 0.2 + 0.8

  ctx.save()
  // 1. 穿透双轨刻度的激光游标刃线
  const innerR = r - 18
  const outerR = r + 20
  ctx.beginPath()
  ctx.moveTo(cx + Math.cos(angle) * innerR, cy + Math.sin(angle) * innerR)
  ctx.lineTo(cx + Math.cos(angle) * outerR, cy + Math.sin(angle) * outerR)
  ctx.strokeStyle = color
  ctx.lineWidth = 2.5
  ctx.shadowColor = color
  ctx.shadowBlur = isHovered ? 16 : 8
  ctx.stroke()

  // 2. 游标卡尺双爪导轨滑块 (机械流线型六边棱镜)
  ctx.translate(hx, hy)
  ctx.rotate(angle)

  // 悬浮/激活时的全息光环脉冲动画
  if (isHovered) {
    ctx.beginPath()
    ctx.arc(0, 0, 18, 0, Math.PI * 2)
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.globalAlpha = 0.5 * pulse
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  // 主体卡尺棱形块
  ctx.beginPath()
  ctx.moveTo(12, 0)
  ctx.lineTo(0, -9)
  ctx.lineTo(-12, 0)
  ctx.lineTo(0, 9)
  ctx.closePath()
  ctx.fillStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = 10
  ctx.fill()
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 1.5
  ctx.stroke()

  // 中心微小高能等离子聚光镜
  ctx.beginPath()
  ctx.arc(0, 0, 3, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()

  // 外侧尖端定位准星点
  ctx.beginPath()
  ctx.arc(14, 0, 2, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()

  ctx.restore()
}

/** 绘制激光扫描播放指针 */
export function drawLaserPlayhead(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  curAngle: number
) {
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(cx + Math.cos(curAngle) * (r - 28), cy + Math.sin(curAngle) * (r - 28))
  ctx.lineTo(cx + Math.cos(curAngle) * (r + 14), cy + Math.sin(curAngle) * (r + 14))
  ctx.strokeStyle = '#0284c7'
  ctx.lineWidth = 2
  ctx.shadowColor = '#38bdf8'
  ctx.shadowBlur = 8
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx + Math.cos(curAngle) * (r + 14), cy + Math.sin(curAngle) * (r + 14), 3, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.fill()
  ctx.restore()
}

/** 绘制关键帧脉冲星标 */
export function drawKeyframePulsars(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  keyframes: number[],
  duration: number,
  hoverKf: number | null
) {
  if (!keyframes.length) return
  ctx.save()
  for (const kf of keyframes) {
    const a = timeToDialAngle(kf, duration)
    const kx = cx + Math.cos(a) * (r + 14)
    const ky = cy + Math.sin(a) * (r + 14)
    const isHover = hoverKf === kf

    ctx.beginPath()
    ctx.arc(kx, ky, isHover ? 4.5 : 2.5, 0, Math.PI * 2)
    ctx.fillStyle = isHover ? '#f59e0b' : '#38bdf8'
    ctx.shadowColor = isHover ? '#f59e0b' : '#38bdf8'
    ctx.shadowBlur = isHover ? 12 : 4
    ctx.fill()

    if (isHover) {
      ctx.beginPath()
      ctx.arc(kx, ky, 8, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)'
      ctx.lineWidth = 1.5
      ctx.stroke()
    }
  }
  ctx.restore()
}

/** 绘制极坐标弧形高能流光进度条与实时数字跟随 */
export function drawCuttingProgressArc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  sAngle: number,
  eAngle: number,
  progress: number,
  _primaryColor: string,
  _accentColor: string
) {
  if (progress <= 0) return
  const clamped = Math.max(0, Math.min(progress, 100))
  const arcLen = eAngle >= sAngle ? eAngle - sAngle : Math.PI * 2 - (sAngle - eAngle)
  const currentArcLen = arcLen * (clamped / 100)
  const headAngle = sAngle + currentArcLen

  ctx.save()

  // 1. 底层高能等离子流光弧 (宽轨发光层)
  ctx.beginPath()
  ctx.arc(cx, cy, r, sAngle, headAngle, false)
  ctx.strokeStyle = '#06b6d4'
  ctx.lineWidth = 5
  ctx.shadowColor = '#06b6d4'
  ctx.shadowBlur = 16
  ctx.stroke()

  // 2. 核心白热激光刃心
  ctx.beginPath()
  ctx.arc(cx, cy, r, sAngle, headAngle, false)
  ctx.strokeStyle = '#ffffff'
  ctx.lineWidth = 2.5
  ctx.shadowColor = '#38bdf8'
  ctx.shadowBlur = 8
  ctx.stroke()
  ctx.shadowBlur = 0

  // 3. 流光前沿高能等离子切割火花
  const headX = cx + Math.cos(headAngle) * r
  const headY = cy + Math.sin(headAngle) * r
  const pulse = Math.sin(Date.now() / 150) * 0.3 + 0.7

  ctx.beginPath()
  ctx.arc(headX, headY, 8 * pulse, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(headX, headY, 3.5, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.shadowColor = '#38bdf8'
  ctx.shadowBlur = 10
  ctx.fill()
  ctx.shadowBlur = 0

  // 4. 沿弧线紧密跟随的实时百分比数字徽章
  const badgeR = r + 26
  const bx = cx + Math.cos(headAngle) * badgeR
  const by = cy + Math.sin(headAngle) * badgeR

  const text = `${Math.round(clamped)}%`
  ctx.font = 'bold 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace'
  const textWidth = ctx.measureText(text).width
  const bw = textWidth + 12
  const bh = 18

  ctx.save()
  ctx.translate(bx, by)
  ctx.beginPath()
  ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 9)
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)'
  ctx.strokeStyle = '#38bdf8'
  ctx.lineWidth = 1
  ctx.shadowColor = 'rgba(56, 189, 248, 0.5)'
  ctx.shadowBlur = 6
  ctx.fill()
  ctx.stroke()

  ctx.fillStyle = '#38bdf8'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.shadowBlur = 0
  ctx.fillText(text, 0, 0.5)
  ctx.restore()

  ctx.restore()
}

