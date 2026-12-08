/**
 * fiberTaskCard.ts — 拟真 3D 光纤全息任务浮标胶囊与悬浮详情卡片渲染引擎
 * 默认显示轻盈微型浮标标牌，悬停时展开高精度水晶微拟物全息详情卡
 * 严格遵循单文件 ≤ 300 行死锁红线与超感视觉规约 (Rule 9, 35)
 */

import { Fiber3D, DownloadTaskItem } from './types'
import { distToSegmentSq } from './fiberSimulation'
import { renderTaskThumbnailPreview } from './fiberThumbnails'

export function getFiberSafeMaxIndex(fiber: Fiber3D, viewW: number = 1200, viewH: number = 800): number {
  const pts = fiber.points
  if (!pts || pts.length <= 1) return 0
  const cx = viewW / 2, cy = viewH / 2
  const maxR = Math.min(viewW * 0.41, (viewH * 0.41) / 0.58, 475)
  for (let i = 0; i < pts.length; i++) {
    if (Math.hypot(pts[i].px - cx, (pts[i].py - cy) / 0.58) >= maxR) return Math.max(1, i)
  }
  return pts.length - 2
}

export function getAnchorOnFiberAtRadius(
  fiber: Fiber3D,
  targetR: number,
  cx: number,
  cy: number
): { px: number; py: number } {
  const pts = fiber.points
  if (!pts || pts.length === 0) return { px: cx, py: cy }
  if (pts.length === 1) return { px: pts[0].px, py: pts[0].py }

  for (let i = 0; i < pts.length - 1; i++) {
    const p1 = pts[i], p2 = pts[i + 1]
    const r1 = Math.hypot(p1.px - cx, (p1.py - cy) / 0.58)
    const r2 = Math.hypot(p2.px - cx, (p2.py - cy) / 0.58)
    if (targetR >= r1 && targetR <= r2) {
      const frac = r2 > r1 ? (targetR - r1) / (r2 - r1) : 0
      return { px: p1.px + (p2.px - p1.px) * frac, py: p1.py + (p2.py - p1.py) * frac }
    }
  }
  const last = pts[pts.length - 2] || pts[pts.length - 1]
  return { px: last.px, py: last.py }
}

export function getTaskCardGeometry(fiber: Fiber3D, viewW: number = 1200, viewH: number = 800) {
  const prog = Math.min(1.0, Math.max(0.0, fiber.displayProgress ?? fiber.progress))
  const cx = viewW / 2, cy = viewH / 2
  const minR = 215, maxR = Math.min(viewW * 0.41, (viewH * 0.41) / 0.58, 475)
  const ringTiers = [0.12, 0.48, 0.84, 0.28, 0.64, 0.98, 0.38, 0.74]
  const tierRatio = ringTiers[Math.abs(fiber.index) % ringTiers.length]
  const targetR = fiber.status === 'completed'
    ? minR + tierRatio * (maxR - minR)
    : 185 + prog * (maxR - 185)

  const anchor = getAnchorOnFiberAtRadius(fiber, targetR, cx, cy)
  const cardW = 236, cardH = 88, pillW = 120, pillH = 22

  const dx = anchor.px - cx, dy = anchor.py - cy
  const angle = Math.atan2(dy, dx), cosA = Math.cos(angle), sinA = Math.sin(angle)
  const discBorderDist = Math.hypot(cosA * 148, sinA * 148 * 0.58)
  const minClear = discBorderDist + 26
  const aDist = Math.hypot(dx, dy)
  const pPush = Math.max(0, minClear + pillW * 0.5 - aDist)
  const cPush = Math.max(0, minClear + cardW * 0.5 - aDist)

  const flipY = (anchor.py + sinA * cPush) - cardH - 14 < 10
  const rawCardY = flipY ? anchor.py + sinA * cPush + 12 : anchor.py + sinA * cPush - cardH - 12

  const minPad = 10
  const cardX = Math.max(minPad, Math.min(viewW - cardW - minPad, anchor.px + cosA * cPush - cardW / 2))
  const cardY = Math.max(minPad, Math.min(viewH - cardH - minPad, rawCardY))
  const pillX = Math.max(minPad, Math.min(viewW - pillW - minPad, anchor.px + cosA * pPush - pillW / 2))
  const pillY = Math.max(minPad, Math.min(viewH - pillH - minPad, anchor.py + sinA * pPush - pillH / 2))

  return { anchor, cardX, cardY, cardW, cardH, pillX, pillY, pillW, pillH }
}

export function renderTaskHologram(
  ctx: CanvasRenderingContext2D,
  fiber: Fiber3D,
  mouseX: number,
  mouseY: number,
  viewW?: number,
  viewH?: number,
  isHoveredExplicit?: boolean
) {
  if (!fiber.targetTask) return
  const task = fiber.targetTask
  const dpr = typeof window !== 'undefined' ? (window.devicePixelRatio || 1) : 1
  const w = viewW ?? (ctx.canvas.width / dpr)
  const h = viewH ?? (ctx.canvas.height / dpr)
  const { anchor, cardX, cardY, cardW, cardH, pillX, pillY, pillW, pillH } = getTaskCardGeometry(fiber, w, h)

  const isCompleted = task.status === 'completed'
  const isPaused = task.status === 'paused'

  const mouseOnCard = mouseX >= cardX && mouseX <= cardX + cardW && mouseY >= cardY && mouseY <= cardY + cardH
  const mouseOnPill = mouseX >= pillX && mouseX <= pillX + pillW && mouseY >= pillY && mouseY <= pillY + pillH
  const isHovered = isHoveredExplicit !== undefined ? isHoveredExplicit : (fiber.isHovered || mouseOnCard || mouseOnPill)

  ctx.save()

  const tetherX = isHovered
    ? Math.max(cardX + 16, Math.min(cardX + cardW - 16, anchor.px))
    : Math.max(pillX + 16, Math.min(pillX + pillW - 16, anchor.px))
  const tetherY = isHovered ? (anchor.py < cardY ? cardY : cardY + cardH) : (anchor.py < pillY ? pillY : pillY + pillH)
  const brandEl = typeof document !== 'undefined' ? getComputedStyle(document.documentElement) : null
  const brand = { color: brandEl?.getPropertyValue('--brand').trim() || '#2961eb', rgb: brandEl?.getPropertyValue('--brand-rgb').trim() || '41, 97, 235' }
  const themeColor = isCompleted ? '#10b981' : isPaused ? '#f59e0b' : brand.color

  const tetherW = isHovered ? 3.0 : 2.0
  ctx.beginPath(); ctx.moveTo(anchor.px, anchor.py); ctx.lineTo(tetherX, tetherY)
  ctx.shadowColor = themeColor; ctx.shadowBlur = isHovered ? 12 : 6
  ctx.strokeStyle = themeColor; ctx.lineWidth = tetherW; ctx.stroke()
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = isHovered ? 1.6 : 1.0; ctx.shadowBlur = 0; ctx.stroke()

  ctx.beginPath(); ctx.arc(anchor.px, anchor.py, isHovered ? 5.5 : 3.5, 0, Math.PI * 2)
  ctx.fillStyle = themeColor; ctx.shadowColor = themeColor; ctx.shadowBlur = isHovered ? 10 : 4; ctx.fill()
  ctx.beginPath(); ctx.arc(anchor.px, anchor.py, isHovered ? 2.8 : 1.8, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'; ctx.shadowBlur = 0; ctx.fill()

  ctx.beginPath(); ctx.arc(tetherX, tetherY, isHovered ? 4.5 : 3, 0, Math.PI * 2)
  ctx.fillStyle = themeColor; ctx.fill()
  ctx.beginPath(); ctx.arc(tetherX, tetherY, isHovered ? 2.2 : 1.5, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'; ctx.fill()

  if (!isHovered) {
    renderPillTag(ctx, pillX, pillY, pillW, pillH, task, fiber, brand)
  } else {
    renderExpandedCard(ctx, cardX, cardY, cardW, cardH, task, fiber, brand)
  }

  ctx.restore()
}

function renderPillTag(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  task: DownloadTaskItem, fiber: Fiber3D, brand: { color: string; rgb: string }
) {
  const isDone = task.status === 'completed', isPaused = task.status === 'paused', isDownloading = task.status === 'downloading'
  ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
  ctx.shadowColor = isDone ? 'rgba(16, 185, 129, 0.25)' : isPaused ? 'rgba(245, 158, 11, 0.25)' : `rgba(${brand.rgb}, 0.35)`
  ctx.shadowBlur = isDownloading ? 10 : 6; ctx.fill(); ctx.shadowBlur = 0

  ctx.strokeStyle = isDone ? '#10b981' : isPaused ? '#f59e0b' : brand.color
  ctx.lineWidth = isDownloading ? 1.8 : 1.2; ctx.stroke()
  ctx.beginPath(); ctx.arc(x + 10, y + h / 2, 3.5, 0, Math.PI * 2)
  ctx.fillStyle = isDone ? '#10b981' : isPaused ? '#f59e0b' : brand.color; ctx.fill()

  ctx.font = 'bold 10px system-ui, sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
  const shortName = task.filename.length > 9 ? task.filename.slice(0, 8) + '…' : task.filename
  const pct = isDone ? '完成' : `${Math.floor(fiber.progress * 100)}%`
  ctx.fillText(`${shortName} ${pct}`, x + 18, y + h / 2)
}

function renderExpandedCard(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number,
  task: DownloadTaskItem, fiber: Fiber3D, brand: { color: string; rgb: string }
) {
  const isDone = task.status === 'completed', isPaused = task.status === 'paused', isDownloading = task.status === 'downloading'
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fillStyle = 'rgba(255, 255, 255, 0.98)'
  ctx.shadowColor = isDone ? 'rgba(16, 185, 129, 0.35)' : isPaused ? 'rgba(245, 158, 11, 0.35)' : `rgba(${brand.rgb}, 0.55)`
  ctx.shadowBlur = isDownloading ? 20 : 14; ctx.fill(); ctx.shadowBlur = 0

  ctx.strokeStyle = isDone ? '#10b981' : isPaused ? '#f59e0b' : brand.color
  ctx.lineWidth = isDownloading ? 2.0 : 1.5; ctx.stroke()

  const thumbSize = 68
  renderTaskThumbnailPreview(ctx, x + 10, y + 10, thumbSize, task, brand.color)

  const rx = x + 10 + thumbSize + 10
  const rw = w - (thumbSize + 30)

  ctx.font = 'bold 11px system-ui, sans-serif'; ctx.fillStyle = '#0f172a'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'
  const fname = task.filename.length > 13 ? task.filename.slice(0, 12) + '…' : task.filename
  ctx.fillText(fname, rx, y + 10)

  ctx.font = '10px system-ui, sans-serif'
  const pct = Math.floor((fiber.displayProgress ?? fiber.progress) * 100)
  const dlB = typeof task.downloaded_bytes === 'number' && !isNaN(task.downloaded_bytes) ? task.downloaded_bytes : 0
  const totB = typeof task.total_bytes === 'number' && !isNaN(task.total_bytes) ? task.total_bytes : 0
  const spdB = typeof task.speed === 'number' && !isNaN(task.speed) ? task.speed : 0
  const sizeMb = (dlB / (1024 * 1024)).toFixed(0)
  const totalMb = totB > 0 ? (totB / (1024 * 1024)).toFixed(0) : '0'
  const spdStr = spdB >= 1024 * 1024 ? `${(spdB / (1024 * 1024)).toFixed(1)} MB/s` : spdB > 0 ? `${(spdB / 1024).toFixed(0)} KB/s` : '0 KB/s'

  ctx.fillStyle = isDone ? '#059669' : isPaused ? '#d97706' : brand.color
  const statusText = isDone ? `已完成 · ${totalMb}M` : isPaused ? `已暂停 · ${pct}%` : `${pct}% · ${spdStr}`
  ctx.fillText(statusText, rx, y + 28)

  ctx.fillStyle = '#64748b'
  ctx.fillText(`${sizeMb} / ${totalMb} MB`, rx, y + 46)

  const barX = rx, barY = y + 66, barW = rw, barH = 5
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 2.5)
  ctx.fillStyle = 'rgba(226, 232, 240, 0.8)'; ctx.fill()
  const fillW = Math.max(3, barW * (fiber.displayProgress ?? fiber.progress))
  ctx.beginPath(); ctx.roundRect(barX, barY, fillW, barH, 2.5)
  ctx.fillStyle = isDone ? '#10b981' : isPaused ? '#f59e0b' : brand.color; ctx.fill()
}

export function isPointInsideCardRect(
  x: number, y: number, fiber: Fiber3D, viewW?: number, viewH?: number, isExpanded: boolean = true
): boolean {
  if (!fiber.targetTask || fiber.status === 'dormant') return false
  const { anchor, cardX, cardY, cardW, cardH, pillX, pillY, pillW, pillH } = getTaskCardGeometry(fiber, viewW, viewH)
  if (isExpanded) {
    if (x >= cardX - 8 && x <= cardX + cardW + 8 && y >= cardY - 8 && y <= cardY + cardH + 8) return true
    if (distToSegmentSq(x, y, anchor.px, anchor.py, cardX + cardW * 0.5, cardY + cardH * 0.5) <= 24 * 24) return true
  }
  return x >= pillX - 6 && x <= pillX + pillW + 6 && y >= pillY - 6 && y <= pillY + pillH + 6
}

export function hitTestFibersTask(
  mouseX: number, mouseY: number, fibers: Fiber3D[], viewW?: number, viewH?: number, activeFiber?: Fiber3D | null
): Fiber3D | null {
  // 1. 若当前悬停展开的大卡片包含鼠标，100% 锁定并阻断穿透
  if (activeFiber?.targetTask && activeFiber.status !== 'dormant') {
    if (isPointInsideCardRect(mouseX, mouseY, activeFiber, viewW, viewH, true)) return activeFiber
  }
  // 2. 优先命中任何任务光纤胶囊药丸实体区域
  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    if (f.status !== 'dormant' && f.targetTask && isPointInsideCardRect(mouseX, mouseY, f, viewW, viewH, false)) return f
  }
  // 3. 智能磁吸与密集多任务解歧加权算法 (磁吸半径 36px，迟滞防抖)
  let bestFiber: Fiber3D | null = null, bestScore = 36
  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    if (f.status === 'dormant' || !f.targetTask) continue
    const pts = f.points
    let minLineSq = Infinity
    for (let j = 0; j < pts.length - 1; j += 2) {
      const pNext = pts[Math.min(pts.length - 1, j + 2)]
      const d = distToSegmentSq(mouseX, mouseY, pts[j].px, pts[j].py, pNext.px, pNext.py)
      if (d < minLineSq) minLineSq = d
    }
    const geom = getTaskCardGeometry(f, viewW, viewH)
    const pillDist = Math.hypot(mouseX - (geom.pillX + geom.pillW * 0.5), mouseY - (geom.pillY + geom.pillH * 0.5))
    let score = Math.min(Math.sqrt(minLineSq), pillDist * 0.85)
    if (f === activeFiber) score *= 0.75 // 25% 迟滞黏滞优势，彻底消除密集相邻任务间的抖动切换
    if (score < bestScore) {
      bestScore = score
      bestFiber = f
    }
  }
  return bestFiber
}

export function hitTestDormantFiber(
  mouseX: number, mouseY: number, fibers: Fiber3D[], viewW?: number, viewH?: number, activeFiber?: Fiber3D | null
): Fiber3D | null {
  // 1. 若光标处于任务卡片、胶囊或任何任务光纤磁吸捕获半径内，全面静默，休眠线条绝不截获
  if (hitTestFibersTask(mouseX, mouseY, fibers, viewW, viewH, activeFiber)) return null
  // 2. 空白休眠线条普通碰撞检测 (阈值 14px)
  let closest: Fiber3D | null = null, minSq = 196
  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    if (f.status !== 'dormant' && f.targetTask) continue
    const pts = f.points
    for (let j = 0; j < pts.length - 1; j += 2) {
      const pNext = pts[Math.min(pts.length - 1, j + 2)]
      const d = distToSegmentSq(mouseX, mouseY, pts[j].px, pts[j].py, pNext.px, pNext.py)
      if (d < minSq) { minSq = d; closest = f }
    }
  }
  return closest
}
