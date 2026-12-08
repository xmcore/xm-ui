/**
 * fiberControls.ts — 中心 3D 旋转全息控制圆盘与任务全息卡片渲染引擎
 * 将 全部/下载中/已完成（带矢量图标）、同心弧形搜索圆环与中心新建整合为自转圆盘
 * 严格遵循单文件 ≤ 300 行死锁红线与超感视觉规约 (Rule 9, 35)
 */

import { CentralControlDisc, DiscControlSector } from './types'

// 兼容性导出，防止旧缓存调用抛出 SyntaxError
export const hitTestNewButton = () => false, hitTestSearch = () => false, hitTestTabs = () => null
export const renderCapsuleTabs = () => {}, renderSearchChamber = () => {}, renderNewButton = () => {}

export function renderCentralControlDisc(ctx: CanvasRenderingContext2D, disc: CentralControlDisc) {
  const { x, y, radius, innerRadius, rotation, tilt } = disc
  if (radius <= 1) return
  const safeInner = Math.max(0, innerRadius)
  const safeOuter = Math.max(safeInner + 1, radius * 1.5)
  ctx.save()

  // 1. 底层微光透镜投影
  const halo = ctx.createRadialGradient(x, y, safeInner, x, y, safeOuter)
  halo.addColorStop(0, 'rgba(41, 97, 235, 0.22)')
  halo.addColorStop(0.6, 'rgba(56, 189, 248, 0.08)')
  halo.addColorStop(1, 'rgba(41, 97, 235, 0)')
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.ellipse(x, y, radius * 1.5, radius * 1.5 * tilt, 0, 0, Math.PI * 2)
  ctx.fill()

  // 2. 外缘刻度旋转齿轮环
  ctx.save()
  ctx.translate(x, y); ctx.scale(1, tilt); ctx.rotate(rotation * 0.4)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.45)'; ctx.lineWidth = 1.2
  for (let i = 0; i < 36; i++) {
    ctx.rotate((Math.PI * 2) / 36); ctx.beginPath(); ctx.moveTo(radius + 2, 0)
    ctx.lineTo(radius + (i % 3 === 0 ? 8 : 4), 0); ctx.stroke()
  }
  ctx.restore()

  // 3. 外环控制扇区：全部 / 下载中 / 已暂停 / 已完成
  renderOuterControlRing(ctx, disc)
  // 4. 中间同心搜索圆环与收缩腾出的音量开关
  renderSearchRing(ctx, disc)
  // 5. 正中央核心：「+ 新建」按钮
  renderCenterNewButton(ctx, disc)

  ctx.restore()
}

function renderOuterControlRing(ctx: CanvasRenderingContext2D, disc: CentralControlDisc) {
  const { x, y, radius, rotation, activeFilter, hoveredSector, tilt } = disc
  const rIn = 88, rOut = radius - 4, sectorAngle = (Math.PI * 2) / 4
  const items = [
    { key: 'all', label: '全部', count: disc.allCount, type: 'all' },
    { key: 'downloading', label: '下载中', count: disc.downloadingCount, type: 'down' },
    { key: 'paused', label: '已暂停', count: disc.pausedCount, type: 'pause' },
    { key: 'completed', label: '已完成', count: disc.completedCount, type: 'done' },
  ]

  for (let i = 0; i < 4; i++) {
    const item = items[i]
    const startA = rotation + i * sectorAngle + 0.04
    const endA = rotation + (i + 1) * sectorAngle - 0.04
    const midA = (startA + endA) / 2
    const isActive = activeFilter === item.key
    const isHover = hoveredSector === item.key

    ctx.save(); ctx.translate(x, y); ctx.scale(1, tilt)
    ctx.beginPath(); ctx.arc(0, 0, rOut, startA, endA); ctx.arc(0, 0, rIn, endA, startA, true); ctx.closePath()
    ctx.fillStyle = isActive ? '#2563eb' : isHover ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.82)'
    ctx.shadowColor = isActive ? 'rgba(37, 99, 235, 0.45)' : 'rgba(148, 163, 184, 0.15)'
    ctx.shadowBlur = isActive ? 12 : 4; ctx.fill(); ctx.shadowBlur = 0
    ctx.strokeStyle = isActive ? '#60a5fa' : isHover ? '#3b82f6' : 'rgba(203, 213, 225, 0.85)'
    ctx.lineWidth = isActive ? 1.8 : 1; ctx.stroke()

    const textR = (rIn + rOut) / 2
    ctx.save(); ctx.translate(Math.cos(midA) * textR, Math.sin(midA) * textR); ctx.rotate(midA + Math.PI / 2)
    const fgColor = isActive ? '#ffffff' : isHover ? '#1d4ed8' : '#334155'
    drawSectorIcon(ctx, item.type, -36, 0, fgColor)
    ctx.font = 'bold 12.5px system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
    ctx.fillStyle = fgColor; ctx.fillText(`${item.label} ${item.count}`, -24, 0)
    ctx.restore(); ctx.restore()
  }
}

function drawSectorIcon(ctx: CanvasRenderingContext2D, type: string, x: number, y: number, color: string) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1.4
  if (type === 'all') {
    ctx.strokeRect(x - 5, y - 5, 10, 3); ctx.strokeRect(x - 5, y - 1, 10, 3); ctx.strokeRect(x - 5, y + 3, 10, 3)
  } else if (type === 'down') {
    ctx.beginPath(); ctx.moveTo(x, y - 5); ctx.lineTo(x, y + 2)
    ctx.moveTo(x - 3.5, y - 1); ctx.lineTo(x, y + 2.5); ctx.lineTo(x + 3.5, y - 1)
    ctx.moveTo(x - 5, y + 5); ctx.lineTo(x + 5, y + 5); ctx.stroke()
  } else if (type === 'pause') {
    ctx.beginPath(); ctx.rect(x - 4, y - 5, 2.6, 10); ctx.rect(x + 1.4, y - 5, 2.6, 10); ctx.fill()
  } else {
    ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(x - 3, y - 0.5); ctx.lineTo(x - 0.5, y + 2); ctx.lineTo(x + 3, y - 2); ctx.stroke()
  }
  ctx.restore()
}

/**
 * 围绕中心新建按钮的同心搜索圆环与音效开关（搜索环收缩腾出底部空间放置音量图标）
 */
function renderSearchRing(ctx: CanvasRenderingContext2D, disc: CentralControlDisc) {
  const { x, y, tilt, hoveredSector, searchText, searchFocused, cursorTimer, audioEnabled } = disc
  const rIn = 48
  const rOut = 84
  const rMid = (rIn + rOut) / 2
  const isSearchHover = hoveredSector === 'search'
  const isAudioHover = hoveredSector === 'audio'

  ctx.save()
  ctx.translate(x, y)
  ctx.scale(1, tilt)

  // 1. 同心搜索圆环底板（底部收缩腾出 60° 空间，覆盖 120°~60° 顺时针共 300°）
  const sStart = (120 * Math.PI) / 180
  const sEnd = (60 * Math.PI) / 180

  ctx.beginPath()
  ctx.arc(0, 0, rOut, sStart, sEnd, false)
  ctx.arc(0, 0, rIn, sEnd, sStart, true)
  ctx.closePath()

  ctx.fillStyle = searchFocused
    ? '#ffffff'
    : isSearchHover
      ? 'rgba(255, 255, 255, 0.96)'
      : 'rgba(248, 250, 252, 0.88)'
  ctx.shadowColor = searchFocused ? 'rgba(37, 99, 235, 0.35)' : 'rgba(148, 163, 184, 0.2)'
  ctx.shadowBlur = searchFocused ? 10 : 4
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.strokeStyle = searchFocused ? '#2563eb' : isSearchHover ? '#60a5fa' : 'rgba(203, 213, 225, 0.85)'
  ctx.lineWidth = searchFocused ? 1.8 : 1.2
  ctx.lineJoin = 'round'
  ctx.stroke()

  // 2. 弧形围绕圆盘的搜索文字 (Curved / Arched Text Along Circle)
  const fullText = searchText || (searchFocused ? '' : '搜索任务...')
  const cursor = searchFocused && Math.floor(cursorTimer * 2) % 2 === 0 ? '|' : ''
  const displayText = fullText + cursor

  ctx.font = 'bold 11px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = searchFocused ? '#0f172a' : '#475569'

  // 文字沿上圆弧均匀排布 (角度中心位于 -PI/2)
  const charSpacing = 0.165
  const totalAngle = (displayText.length + 1) * charSpacing
  const startAngle = -Math.PI / 2 - totalAngle / 2

  // 弧线上绘制矢量放大镜图标
  const iconAngle = startAngle + charSpacing * 0.5
  ctx.save()
  ctx.translate(Math.cos(iconAngle) * rMid, Math.sin(iconAngle) * rMid)
  ctx.rotate(iconAngle + Math.PI / 2)
  ctx.strokeStyle = searchFocused ? '#2563eb' : '#64748b'
  ctx.lineWidth = 1.3
  ctx.beginPath()
  ctx.arc(-1, -1, 3.2, 0, Math.PI * 2)
  ctx.moveTo(1.5, 1.5)
  ctx.lineTo(4, 4)
  ctx.stroke()
  ctx.restore()

  // 逐字沿圆环弧度旋转贴合排版
  for (let i = 0; i < displayText.length; i++) {
    const ch = displayText[i]
    const chAngle = startAngle + (i + 1.5) * charSpacing
    ctx.save()
    ctx.translate(Math.cos(chAngle) * rMid, Math.sin(chAngle) * rMid)
    ctx.rotate(chAngle + Math.PI / 2)
    ctx.fillText(ch, 0, 0)
    ctx.restore()
  }

  // 3. 搜索环收缩后腾出的底部独立音量图标按钮（覆盖 66° ~ 114°）
  const aStart = (66 * Math.PI) / 180
  const aEnd = (114 * Math.PI) / 180

  ctx.beginPath()
  ctx.arc(0, 0, rOut, aStart, aEnd, false)
  ctx.arc(0, 0, rIn, aEnd, aStart, true)
  ctx.closePath()

  ctx.fillStyle = audioEnabled
    ? (isAudioHover ? '#eff6ff' : 'rgba(239, 246, 255, 0.94)')
    : (isAudioHover ? 'rgba(255, 255, 255, 0.98)' : 'rgba(248, 250, 252, 0.9)')
  ctx.shadowColor = isAudioHover ? 'rgba(37, 99, 235, 0.25)' : 'rgba(148, 163, 184, 0.15)'
  ctx.shadowBlur = isAudioHover ? 8 : 3
  ctx.fill()
  ctx.shadowBlur = 0

  ctx.strokeStyle = isAudioHover ? '#2563eb' : audioEnabled ? '#60a5fa' : 'rgba(203, 213, 225, 0.85)'
  ctx.lineWidth = isAudioHover ? 1.6 : 1.2
  ctx.lineJoin = 'round'
  ctx.stroke()

  // 4. 绘制纯矢量音量图标（小喇叭 + 声波/静音线）
  ctx.save()
  ctx.translate(0, rMid)
  const iconColor = audioEnabled
    ? (isAudioHover ? '#1d4ed8' : '#2563eb')
    : (isAudioHover ? '#475569' : '#94a3b8')
  ctx.fillStyle = iconColor
  ctx.strokeStyle = iconColor
  ctx.lineWidth = 1.3
  ctx.lineJoin = 'round'

  // 扬声器主体
  ctx.beginPath()
  ctx.moveTo(-6, -2.5)
  ctx.lineTo(-3.5, -2.5)
  ctx.lineTo(-0.5, -5.5)
  ctx.lineTo(-0.5, 5.5)
  ctx.lineTo(-3.5, 2.5)
  ctx.lineTo(-6, 2.5)
  ctx.closePath()
  ctx.fill()

  if (audioEnabled) {
    // 开启状态：音波弧线
    ctx.beginPath()
    ctx.arc(-0.5, 0, 4, -Math.PI / 3, Math.PI / 3)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(-0.5, 0, 7.5, -Math.PI / 3.2, Math.PI / 3.2)
    ctx.stroke()
  } else {
    // 静音状态：静音 ✕
    ctx.beginPath()
    ctx.moveTo(3, -3.5); ctx.lineTo(7.5, 3.5)
    ctx.moveTo(7.5, -3.5); ctx.lineTo(3, 3.5)
    ctx.stroke()
  }
  ctx.restore()

  // 悬停音效状态提示微标
  if (isAudioHover) {
    ctx.font = 'bold 9px system-ui, sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.fillStyle = audioEnabled ? '#2563eb' : '#64748b'
    ctx.fillText(audioEnabled ? '音效: 开启' : '音效: 关闭', 0, rOut + 2)
  }

  ctx.restore()
}

function renderCenterNewButton(ctx: CanvasRenderingContext2D, disc: CentralControlDisc) {
  const { x, y, innerRadius, tilt, hoveredSector, pulsePhase } = disc
  const isHover = hoveredSector === 'new'
  ctx.save(); ctx.translate(x, y); ctx.scale(1, tilt)
  ctx.beginPath(); ctx.arc(0, 0, innerRadius, 0, Math.PI * 2)
  ctx.fillStyle = isHover ? '#1d4ed8' : '#2563eb'
  ctx.shadowColor = 'rgba(37, 99, 235, 0.45)'; ctx.shadowBlur = isHover ? 16 : 8 + Math.sin(pulsePhase) * 2
  ctx.fill(); ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 1.6; ctx.stroke()
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px system-ui, sans-serif'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('+ 新建', 0, 0)
  ctx.restore()
}

export function hitTestCentralDisc(mouseX: number, mouseY: number, disc: CentralControlDisc): DiscControlSector {
  const dx = mouseX - disc.x, dy = (mouseY - disc.y) / disc.tilt, dist = Math.hypot(dx, dy)
  if (dist <= 44) return 'new'
  if (dist > 44 && dist <= 88) {
    const angle = Math.atan2(dy, dx)
    return angle >= 1.05 && angle <= 2.09 ? 'audio' : 'search'
  }
  if (dist > 88 && dist <= disc.radius + 8) {
    let angle = (Math.atan2(dy, dx) - disc.rotation) % (Math.PI * 2)
    if (angle < 0) angle += Math.PI * 2
    const sectors: DiscControlSector[] = ['all', 'downloading', 'paused', 'completed']
    return sectors[Math.floor(angle / (Math.PI / 2)) % 4]
  }
  return 'none'
}

export { renderTaskHologram, hitTestFibersTask, hitTestDormantFiber, getFiberSafeMaxIndex, isPointInsideCardRect, getTaskCardGeometry } from './fiberTaskCard'
