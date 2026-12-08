/**
 * fiberRenderer.ts — 3D 地面视角拟真玻璃光纤实体、贯穿流光脉冲与全息卡片渲染引擎
 * 呈现立体地面阴影、高折射玻璃光纤管体、表面高光折射与从头流到尾越界的水流微光
 * 严格遵循单文件 ≤ 300 行死锁红线与超感视觉规约 (Rule 9, 35)
 */

import { Fiber3D, FiberPoint3D } from './types'
import { getFiberSafeMaxIndex } from './fiberTaskCard'

export function renderBackdrop(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save()
  const bgGrad = ctx.createRadialGradient(
    width * 0.5, height * 0.5, 40, width * 0.5, height * 0.5, Math.max(width, height) * 0.75
  )
  bgGrad.addColorStop(0, '#f8fafc'); bgGrad.addColorStop(0.5, '#f1f5f9'); bgGrad.addColorStop(1, '#e2e8f0')
  ctx.fillStyle = bgGrad; ctx.fillRect(0, 0, width, height); ctx.restore()
}

export function renderFibers(ctx: CanvasRenderingContext2D, fibers: Fiber3D[], filter: string, search: string) {
  const normSearch = search.trim().toLowerCase()
  renderFiberGroundShadows(ctx, fibers)
  renderFiberGlassTubes(ctx, fibers)

  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    if (f.status === 'dormant') continue
    if (filter === 'downloading' && f.status !== 'downloading') continue
    if (filter === 'paused' && f.status !== 'paused') continue
    if (filter === 'completed' && f.status !== 'completed') continue
    if (normSearch && !f.filename?.toLowerCase().includes(normSearch)) continue

    if (f.status === 'completed') renderCompletedFiber(ctx, f)
    else if (f.status === 'downloading') renderDownloadingFiber(ctx, f)
    else renderPausedFiber(ctx, f)
  }

  renderFlowingPhotons(ctx, fibers)
  renderFiberSpecularHighlights(ctx, fibers)
  renderHoveredFiber(ctx, fibers)
}

function renderFiberGroundShadows(ctx: CanvasRenderingContext2D, fibers: Fiber3D[]) {
  ctx.save(); ctx.strokeStyle = 'rgba(15, 23, 42, 0.05)'; ctx.beginPath()
  for (let i = 0; i < fibers.length; i += 2) {
    if (fibers[i].status !== 'dormant') continue
    const pts = fibers[i].points; ctx.lineWidth = fibers[i].thickness + 0.5
    ctx.moveTo(pts[0].px, pts[0].py + 2)
    for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j].px, pts[j].py + 2)
  }
  ctx.stroke(); ctx.restore()
}

function renderFiberGlassTubes(ctx: CanvasRenderingContext2D, fibers: Fiber3D[]) {
  ctx.save()
  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    if (f.status !== 'dormant') continue
    ctx.beginPath(); drawFiberPath(ctx, f)
    ctx.strokeStyle = `rgba(186, 215, 245, ${f.activeGlow * 0.42})`
    ctx.lineWidth = Math.max(0.9, f.thickness * 0.75); ctx.stroke()
  }
  ctx.restore()
}

function renderFiberSpecularHighlights(ctx: CanvasRenderingContext2D, fibers: Fiber3D[]) {
  ctx.save(); ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'; ctx.lineWidth = 0.8; ctx.beginPath()
  for (let i = 0; i < fibers.length; i += 3) {
    if (fibers[i].status !== 'dormant') continue
    const pts = fibers[i].points
    ctx.moveTo(pts[0].px, pts[0].py - 0.5)
    for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j].px, pts[j].py - 0.5)
  }
  ctx.stroke(); ctx.restore()
}

function renderFlowingPhotons(ctx: CanvasRenderingContext2D, fibers: Fiber3D[]) {
  ctx.save()
  for (let i = 0; i < fibers.length; i += 2) {
    const f = fibers[i]
    if (f.status !== 'dormant') continue
    const pts = f.points; const totalPts = pts.length
    if (totalPts < 2) continue

    const cycle = (f.photonOffset * 1.6 + f.index * 17) % 260
    const progress = cycle / 260
    const headT = progress * 1.35
    const tailT = Math.max(0, headT - 0.38)
    if (tailT >= 1.0 || headT <= 0) continue

    const startIdx = Math.max(0, Math.floor(tailT * (totalPts - 1)))
    const endIdx = Math.min(totalPts - 1, Math.ceil(headT * (totalPts - 1)))
    if (startIdx >= endIdx) continue

    const pStart = pts[startIdx], pEnd = pts[endIdx]
    if (!pStart || !pEnd) continue

    const grad = ctx.createLinearGradient(pStart.px, pStart.py, pEnd.px, pEnd.py)
    grad.addColorStop(0, 'rgba(56, 189, 248, 0)'); grad.addColorStop(0.4, 'rgba(148, 163, 184, 0.18)')
    grad.addColorStop(0.8, 'rgba(186, 230, 253, 0.30)'); grad.addColorStop(1, 'rgba(186, 230, 253, 0.05)')

    ctx.beginPath(); ctx.moveTo(pStart.px, pStart.py)
    for (let j = startIdx + 1; j <= endIdx; j++) ctx.lineTo(pts[j].px, pts[j].py)
    ctx.strokeStyle = grad; ctx.lineWidth = Math.max(1.0, f.thickness * 0.7); ctx.stroke()
  }
  ctx.restore()
}

function renderHoveredFiber(ctx: CanvasRenderingContext2D, fibers: Fiber3D[]) {
  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    if (f.hoverGlow <= 0.05) continue
    const pts = f.points
    if (pts.length < 2) continue

    ctx.save()
    ctx.strokeStyle = `rgba(15, 23, 42, ${0.14 * f.hoverGlow})`
    ctx.lineWidth = f.thickness + f.hoverGlow * 2.0
    ctx.beginPath(); ctx.moveTo(pts[0].px, pts[0].py + 3)
    for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j].px, pts[j].py + 3)
    ctx.stroke()

    const magW = f.thickness + f.hoverGlow * 1.8; const glow = 16 * f.hoverGlow

    if (f.status === 'completed') renderCompletedFiber(ctx, f, magW, glow)
    else if (f.status === 'downloading') renderDownloadingFiber(ctx, f, magW, glow)
    else if (f.status === 'paused') renderPausedFiber(ctx, f, magW, glow)
    else {
      ctx.strokeStyle = `rgba(59, 130, 246, ${0.45 + f.hoverGlow * 0.25})`
      ctx.lineWidth = magW; ctx.shadowColor = 'rgba(59, 130, 246, 0.35)'; ctx.shadowBlur = glow
      drawFiberPath(ctx, f); ctx.stroke()
      ctx.strokeStyle = `rgba(191, 219, 254, ${0.68 + f.hoverGlow * 0.2})`
      ctx.lineWidth = 1.0; ctx.shadowBlur = 0; drawFiberPath(ctx, f); ctx.stroke()
    }

    ctx.strokeStyle = `rgba(255, 255, 255, ${0.65 * f.hoverGlow})`; ctx.lineWidth = 0.9
    ctx.beginPath(); ctx.moveTo(pts[0].px, pts[0].py - 0.7)
    for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j].px, pts[j].py - 0.7)
    ctx.stroke(); ctx.restore()
    break
  }
}

function renderCompletedFiber(ctx: CanvasRenderingContext2D, f: Fiber3D, magW?: number, glow?: number) {
  ctx.save()
  if (glow) { ctx.shadowColor = 'rgba(16, 185, 129, 0.45)'; ctx.shadowBlur = glow }
  ctx.strokeStyle = glow ? 'rgba(16, 185, 129, 0.65)' : 'rgba(16, 185, 129, 0.32)'
  ctx.lineWidth = magW ?? Math.max(1.2, f.thickness * 0.72)
  drawFiberPath(ctx, f); ctx.stroke()

  ctx.strokeStyle = glow ? 'rgba(167, 243, 208, 0.85)' : 'rgba(167, 243, 208, 0.55)'
  ctx.lineWidth = glow ? 1.1 : 0.9; ctx.shadowBlur = 0
  drawFiberPath(ctx, f); ctx.stroke(); ctx.restore()
}

function traceSubPixelProgress(ctx: CanvasRenderingContext2D, pts: FiberPoint3D[], maxIdx: number, prog: number): { x: number; y: number } {
  const targetFloat = Math.max(0.5, Math.min(maxIdx, prog * maxIdx))
  const baseIdx = Math.floor(targetFloat)
  const frac = targetFloat - baseIdx
  ctx.beginPath()
  ctx.moveTo(pts[0].px, pts[0].py)
  for (let j = 1; j <= baseIdx; j++) ctx.lineTo(pts[j].px, pts[j].py)
  let endX = pts[baseIdx].px, endY = pts[baseIdx].py
  if (frac > 0.001 && baseIdx + 1 < pts.length) {
    endX += (pts[baseIdx + 1].px - endX) * frac
    endY += (pts[baseIdx + 1].py - endY) * frac
    ctx.lineTo(endX, endY)
  }
  return { x: endX, y: endY }
}

function renderDownloadingFiber(ctx: CanvasRenderingContext2D, f: Fiber3D, magW?: number, glow?: number) {
  ctx.save()
  const pts = f.points
  const prog = Math.min(1.0, Math.max(0.0, f.displayProgress ?? f.progress))
  const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1
  const maxIdx = getFiberSafeMaxIndex(f, ctx.canvas.width / dpr, ctx.canvas.height / dpr)
  const thick = magW ?? (f.thickness + 2.2)

  // 1. 底层完整玻璃光纤管身 (保证整条物理链路清晰贯穿到底)
  ctx.beginPath(); drawFiberPath(ctx, f)
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.22)'; ctx.lineWidth = f.thickness + 0.8; ctx.stroke()

  // 2. 亚像素平滑水冷发光通道 (从圆盘起点连续流淌至进度最前端)
  const front = traceSubPixelProgress(ctx, pts, maxIdx, prog)
  ctx.shadowColor = '#0284c7'; ctx.shadowBlur = glow ?? (f.isHovered ? 20 : 14)
  ctx.strokeStyle = '#0284c7'; ctx.lineWidth = thick; ctx.stroke()

  // 3. 真实高频流动电浆电流 (以 setLineDash 驱动，彻底消除马赛克顿挫)
  ctx.setLineDash([16, 12, 8, 16])
  ctx.lineDashOffset = -f.photonOffset * 4.5
  ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 8
  ctx.strokeStyle = '#00f0ff'; ctx.lineWidth = Math.max(1.6, thick * 0.58); ctx.stroke()

  ctx.setLineDash([4, 28, 8, 36])
  ctx.lineDashOffset = -f.photonOffset * 6.5
  ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 4
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.1; ctx.stroke()
  ctx.setLineDash([])

  // 4. 圆盘中枢源头电流喷涌电晕 (展现数据源源不断从圆盘注入光纤)
  const sourcePulse = 4.2 + Math.sin(f.photonOffset * 0.25) * 1.2
  ctx.beginPath(); ctx.arc(pts[0].px, pts[0].py, sourcePulse, 0, Math.PI * 2)
  ctx.fillStyle = '#00f0ff'; ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 10; ctx.fill()
  ctx.beginPath(); ctx.arc(pts[0].px, pts[0].py, 2.0, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 0; ctx.fill()

  // 5. 波前电流触点与能量光弧 (柔和推进的电弧呼吸环)
  if (prog < 0.999) {
    const wavePulse = 5.2 + Math.sin(f.photonOffset * 0.2) * 1.6
    ctx.beginPath(); ctx.arc(front.x, front.y, wavePulse, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(0, 240, 255, 0.75)'; ctx.lineWidth = 1.4
    ctx.shadowColor = '#00f0ff'; ctx.shadowBlur = 8; ctx.stroke()

    ctx.beginPath(); ctx.arc(front.x, front.y, 3.2, 0, Math.PI * 2)
    ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 6; ctx.fill()
  }
  ctx.restore()
}

function renderPausedFiber(ctx: CanvasRenderingContext2D, f: Fiber3D, magW?: number, glow?: number) {
  ctx.save()
  if (glow) { ctx.shadowColor = 'rgba(245, 158, 11, 0.45)'; ctx.shadowBlur = glow }
  ctx.strokeStyle = glow ? 'rgba(245, 158, 11, 0.65)' : 'rgba(245, 158, 11, 0.30)'
  ctx.lineWidth = magW ?? Math.max(1.2, f.thickness * 0.72)
  drawFiberPath(ctx, f); ctx.stroke()

  ctx.strokeStyle = glow ? 'rgba(253, 230, 138, 0.85)' : 'rgba(253, 230, 138, 0.50)'
  ctx.lineWidth = glow ? 1.1 : 0.9; ctx.shadowBlur = 0
  drawFiberPath(ctx, f); ctx.stroke(); ctx.restore()
}

function drawFiberPath(ctx: CanvasRenderingContext2D, f: Fiber3D) {
  const pts = f.points; ctx.beginPath(); ctx.moveTo(pts[0].px, pts[0].py)
  for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j].px, pts[j].py)
}
