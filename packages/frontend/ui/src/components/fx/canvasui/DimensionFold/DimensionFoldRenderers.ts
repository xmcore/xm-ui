/**
 * @file DimensionFoldRenderers.ts
 * @description 3D 粒子大气压强向心挤压场与星轨天体能量核心原生 Canvas 渲染器
 * 严格遵从单文件 ≤ 300 行死锁红线与无外部臃肿依赖标准
 */

import type {
  CompressionNodeItem, PressureJet, CollisionSpark, ClickRipple,
} from './DimensionFoldTypes'

export function drawAtmosphericField(
  ctx: CanvasRenderingContext2D,
  currentR: number,
  baseR: number,
  jets: PressureJet[],
  sparks: CollisionSpark[],
  ripples: ClickRipple[],
  time: number,
  isProcessing: boolean,
) {
  if (currentR <= 2) return

  // 1. 星轨精密刻度盘 (72 道星轨刻度线，无缝融入科技蓝背景)
  const tickCount = 72
  for (let i = 0; i < tickCount; i++) {
    const a = (i / tickCount) * Math.PI * 2, isMajor = i % 6 === 0
    const len = isMajor ? 8 : 4, r1 = baseR + 2, r2 = baseR + 2 + len
    ctx.beginPath(); ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2)
    ctx.strokeStyle = isMajor ? 'rgba(59, 130, 246, 0.65)' : 'rgba(6, 182, 212, 0.28)'
    ctx.lineWidth = isMajor ? 1.5 : 0.8; ctx.stroke()
  }

  // 2. 向心等压波环 (强劲大气压强由外向内层层挤压)
  const waveCount = isProcessing ? 6 : 4, speed = isProcessing ? 0.003 : 0.001
  for (let i = 0; i < waveCount; i++) {
    const phase = (time * speed + i / waveCount) % 1.0
    const r = baseR + 32 - phase * (baseR + 32 - currentR)
    if (r > currentR) {
      const alpha = Math.sin(phase * Math.PI) * (isProcessing ? 0.5 : 0.22)
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(37, 99, 235, ${alpha})`; ctx.lineWidth = isProcessing ? 2.5 : 1.2
      ctx.setLineDash([10, 12]); ctx.stroke(); ctx.setLineDash([])
    }
  }

  // 3. 高压粒子射流 (从外周高速向内轰击)
  for (const jet of jets) {
    const startDist = baseR + 38, dist = startDist - jet.progress * (startDist - currentR)
    ctx.beginPath(); ctx.arc(Math.cos(jet.angle + jet.spread) * dist, Math.sin(jet.angle + jet.spread) * dist, jet.size, 0, Math.PI * 2)
    ctx.fillStyle = jet.color; ctx.shadowColor = jet.color; ctx.shadowBlur = isProcessing ? 14 : 7
    ctx.fill(); ctx.shadowBlur = 0
  }

  // 4. 碰撞火花与等离子溅射粒子
  for (const sp of sparks) {
    ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2)
    ctx.fillStyle = sp.color; ctx.globalAlpha = Math.max(0, 1 - sp.life / sp.maxLife)
    ctx.fill(); ctx.globalAlpha = 1.0
  }

  // 5. 点击冲击波环
  for (const rip of ripples) {
    ctx.beginPath(); ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2)
    ctx.strokeStyle = rip.color; ctx.globalAlpha = rip.alpha; ctx.lineWidth = 2; ctx.stroke(); ctx.globalAlpha = 1.0
  }
}

export function drawCelestialNode(
  ctx: CanvasRenderingContext2D,
  node: CompressionNodeItem,
  isHovered: boolean,
  isProcessing: boolean,
  time: number,
) {
  const { x, y, label, subLabel, active, color, id } = node
  ctx.save(); ctx.translate(x, y); ctx.scale(isHovered ? 1.12 : 1.0, isHovered ? 1.12 : 1.0)

  if (id === 'launch') {
    drawLaunchThruster(ctx, label, subLabel, isHovered, isProcessing, time)
    ctx.restore(); return
  }

  // 旋转陀螺刻度双环
  const rot1 = time * (active ? 0.003 : 0.001), rot2 = -time * (active ? 0.004 : 0.0015)
  ctx.beginPath(); ctx.arc(0, 0, 16, rot1, rot1 + Math.PI * 1.5)
  ctx.strokeStyle = active ? color : isHovered ? '#38bdf8' : 'rgba(255, 255, 255, 0.3)'
  ctx.lineWidth = 1.8
  if (active || isHovered) { ctx.shadowColor = active ? color : '#38bdf8'; ctx.shadowBlur = 14 }
  ctx.stroke(); ctx.shadowBlur = 0

  ctx.beginPath(); ctx.arc(0, 0, 11, rot2, rot2 + Math.PI * 1.3)
  ctx.strokeStyle = active ? 'rgba(255, 255, 255, 0.8)' : 'rgba(255, 255, 255, 0.2)'; ctx.lineWidth = 1.2; ctx.stroke()

  // 中心脉冲天体能量球 / 播放暂停图标
  if (id === 'play') {
    ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2)
    ctx.fillStyle = active ? '#2563eb' : isHovered ? '#0284c7' : 'rgba(15, 23, 42, 0.85)'
    ctx.fill()
    ctx.strokeStyle = active ? '#38bdf8' : '#94a3b8'; ctx.lineWidth = 1.2; ctx.stroke()

    // 绘制播放 ▶ 或 暂停 ❚❚ 微晶符号
    if (active) {
      // 暂停双竖线
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(-3.5, -4, 2.2, 8)
      ctx.fillRect(1.3, -4, 2.2, 8)
    } else {
      // 播放三角
      ctx.beginPath(); ctx.moveTo(-2.5, -4.5); ctx.lineTo(4.5, 0); ctx.lineTo(-2.5, 4.5); ctx.closePath()
      ctx.fillStyle = '#ffffff'; ctx.fill()
    }
  } else {
    ctx.beginPath(); ctx.arc(0, 0, active ? 5.5 : 4, 0, Math.PI * 2)
    ctx.fillStyle = active ? color : isHovered ? '#67e8f9' : '#94a3b8'
    if (active || isHovered) { ctx.shadowColor = active ? color : '#38bdf8'; ctx.shadowBlur = 12 }
    ctx.fill(); ctx.shadowBlur = 0
  }

  // 全息动态文字 (无底框卡片感)
  const isTop = y < 0, isLeft = x < -10, isRight = x > 10
  ctx.font = 'bold 13px system-ui, -apple-system, sans-serif'
  ctx.textAlign = isLeft ? 'right' : isRight ? 'left' : 'center'
  ctx.textBaseline = isTop ? 'bottom' : 'top'
  const tx = isLeft ? -26 : isRight ? 26 : 0, ty = isTop ? -8 : 8
  ctx.fillStyle = active ? '#ffffff' : isHovered ? '#e2e8f0' : '#cbd5e1'
  if (active || isHovered) { ctx.shadowColor = active ? color : 'rgba(255,255,255,0.4)'; ctx.shadowBlur = 10 }
  ctx.fillText(label, tx, ty); ctx.shadowBlur = 0

  if (subLabel) {
    ctx.font = 'bold 11px monospace'; ctx.fillStyle = active ? color : '#94a3b8'
    ctx.fillText(subLabel, tx, isTop ? ty - 16 : ty + 16)
  }
  ctx.restore()
}

function drawLaunchThruster(
  ctx: CanvasRenderingContext2D,
  label: string,
  subLabel: string,
  isHovered: boolean,
  isProcessing: boolean,
  time: number,
) {
  const w = 150, h = 36, r = 18, left = -w / 2, top = -h / 2
  ctx.beginPath(); ctx.roundRect(left, top, w, h, r)
  ctx.fillStyle = isProcessing ? 'rgba(245, 158, 11, 0.28)' : isHovered ? 'rgba(37, 99, 235, 0.35)' : 'rgba(15, 23, 42, 0.88)'
  ctx.fill()
  ctx.lineWidth = isProcessing ? 2.2 : isHovered ? 1.8 : 1.4
  ctx.strokeStyle = isProcessing ? '#f59e0b' : isHovered ? '#38bdf8' : '#2563eb'
  ctx.shadowColor = isProcessing ? '#f59e0b' : '#38bdf8'; ctx.shadowBlur = isProcessing ? 18 : 8
  ctx.stroke(); ctx.shadowBlur = 0

  const spin = time * (isProcessing ? 0.015 : 0.003), coreX = left + 20, coreY = 0
  ctx.beginPath(); ctx.arc(coreX, coreY, 7.5, 0, Math.PI * 2)
  ctx.strokeStyle = isProcessing ? '#fbbf24' : '#67e8f9'; ctx.lineWidth = 1.4; ctx.stroke()
  for (let b = 0; b < 3; b++) {
    const ba = spin + (b / 3) * Math.PI * 2
    ctx.beginPath(); ctx.moveTo(coreX, coreY); ctx.lineTo(coreX + Math.cos(ba) * 6, coreY + Math.sin(ba) * 6)
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke()
  }

  ctx.font = 'bold 13px system-ui, -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'; ctx.fillText(label, 8, 0)
}

export function drawSingularityBoundary(
  ctx: CanvasRenderingContext2D,
  baseR: number,
  currentR: number,
  progress: number,
  burstRadius: number,
  time: number,
) {
  // 1. 基准外圆轨 (流光科技蓝)
  ctx.beginPath(); ctx.arc(0, 0, baseR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(37, 99, 235, 0.45)'; ctx.lineWidth = 2.2; ctx.stroke()
  ctx.beginPath(); ctx.arc(0, 0, baseR + 8, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.25)'; ctx.lineWidth = 1
  ctx.setLineDash([4, 12]); ctx.stroke(); ctx.setLineDash([])

  // 2. 外轨高能电流/水流环进度条 (围绕大圆环顺时针奔涌)
  if (progress > 0) {
    const pAngle = -Math.PI / 2 + (progress / 100) * Math.PI * 2

    // 底层霓虹晕染
    ctx.beginPath(); ctx.arc(0, 0, baseR, -Math.PI / 2, pAngle)
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.5)'; ctx.lineWidth = 12
    ctx.shadowColor = '#2563eb'; ctx.shadowBlur = 20; ctx.stroke(); ctx.shadowBlur = 0

    // 核心高光电弧渐变线
    const grad = ctx.createLinearGradient(-baseR, -baseR, baseR, baseR)
    grad.addColorStop(0, '#2563eb'); grad.addColorStop(0.5, '#06b6d4'); grad.addColorStop(1, '#38bdf8')
    ctx.beginPath(); ctx.arc(0, 0, baseR, -Math.PI / 2, pAngle)
    ctx.strokeStyle = grad; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke(); ctx.lineCap = 'butt'

    // 电流波节光子
    const flowPhase = (time * 0.003) % 1.0
    for (let k = 0; k < 3; k++) {
      const sPhase = (flowPhase + k / 3) % 1.0
      if (sPhase * 100 <= progress) {
        const sa = -Math.PI / 2 + (sPhase * 100 / 100) * Math.PI * 2
        ctx.beginPath(); ctx.arc(Math.cos(sa) * baseR, Math.sin(sa) * baseR, 3.5, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#67e8f9'; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0
      }
    }

    // 电流头部高亮光子信标
    const hx = Math.cos(pAngle) * baseR, hy = Math.sin(pAngle) * baseR
    ctx.beginPath(); ctx.arc(hx, hy, 5.5, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 18; ctx.fill(); ctx.shadowBlur = 0

    // 顶部全息进度百分比读数
    ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'
    ctx.fillStyle = '#38bdf8'; ctx.shadowColor = 'rgba(56, 189, 248, 0.7)'; ctx.shadowBlur = 10
    ctx.fillText(`${Math.round(progress)}%`, 0, -baseR - 16); ctx.shadowBlur = 0
  }

  // 3. 动态收缩圆圈高能向心约束环 (牢固收束正在坍缩微缩的视频)
  if (progress > 0 && currentR > 3) {
    ctx.beginPath(); ctx.arc(0, 0, currentR, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)'; ctx.lineWidth = 3
    ctx.shadowColor = '#0284c7'; ctx.shadowBlur = 18; ctx.stroke(); ctx.shadowBlur = 0
  }

  // 4. 超新星冲击波 (100% 压缩完毕爆发)
  if (burstRadius > 0) {
    ctx.beginPath(); ctx.arc(0, 0, burstRadius, 0, Math.PI * 2)
    ctx.strokeStyle = `rgba(56, 189, 248, ${Math.max(0, 1 - burstRadius / 450)})`
    ctx.lineWidth = 4; ctx.shadowColor = '#38bdf8'; ctx.shadowBlur = 24; ctx.stroke(); ctx.shadowBlur = 0
  }
}
