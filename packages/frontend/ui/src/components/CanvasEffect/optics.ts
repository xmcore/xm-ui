export interface LinePoint {
  points: { x: number; y: number }[]
  life: number
  maxLife: number
}

export interface OpticsContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  color: string
  colorRgb: string
  frameCount: number
  lines: LinePoint[]
  active?: boolean
  justActivated?: boolean
}

export function drawOptics(type: string, c: OpticsContext) {
  const { ctx, width, height, color, colorRgb, frameCount, lines, active = false, justActivated = false } = c

  if (type === 'spotlight') {
    const t = frameCount * (active ? 0.055 : 0.025)
    const cx = width / 2 + Math.sin(t) * (width * (active ? 0.34 : 0.26))
    const grad = ctx.createRadialGradient(cx, 0, 4, cx, height, active ? 56 : 44)
    grad.addColorStop(0, active ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.62)')
    grad.addColorStop(0.35, `rgba(${colorRgb}, ${active ? 0.55 : 0.38})`)
    grad.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(cx - (active ? 26 : 20), 0)
    ctx.lineTo(cx + (active ? 26 : 20), 0)
    ctx.lineTo(cx + (active ? 68 : 56), height)
    ctx.lineTo(cx - (active ? 68 : 56), height)
    ctx.closePath()
    ctx.fill()
  } else if (type === 'crack') {
    ctx.lineWidth = active ? 2.0 : 1.5
    ctx.strokeStyle = active ? '#ffffff' : '#fca5a5'
    ctx.shadowColor = active ? '#f87171' : '#ef4444'
    ctx.shadowBlur = active ? 10 : 6
    lines.forEach(l => {
      ctx.beginPath()
      l.points.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y)
        else ctx.lineTo(pt.x, pt.y)
      })
      ctx.globalAlpha = active ? (0.8 + Math.sin(frameCount * 0.18) * 0.2) : 0.72
      ctx.stroke()
    })
  } else if (type === 'ice') {
    ctx.lineWidth = active ? 2.2 : 1.6
    ctx.strokeStyle = active ? '#e0f2fe' : '#bae6fd'
    ctx.shadowColor = '#ffffff'
    ctx.shadowBlur = active ? 10 : 7
    ctx.globalAlpha = active ? 0.95 : 0.78
    ctx.strokeRect(3, 3, width - 6, height - 6)
    const stepX = active ? 18 : 24
    for (let offset = 8; offset < width; offset += stepX) {
      ctx.beginPath()
      ctx.moveTo(offset, 3); ctx.lineTo(offset + (Math.random() - 0.5) * (active ? 12 : 8), active ? 11 : 9)
      ctx.moveTo(offset, height - 3); ctx.lineTo(offset + (Math.random() - 0.5) * (active ? 12 : 8), height - (active ? 11 : 9))
      ctx.stroke()
    }
  } else if (type === 'lightning') {
    const interval = active ? 12 : 20
    if (justActivated || lines.length === 0 || frameCount % interval === 0 || (Math.random() < (active ? 0.1 : 0.05) && lines.length < 2)) {
      const boltCount = active ? 2 : 2
      for (let b = 0; b < boltCount; b++) {
        const points = []
        let curX = 2, curY = height / 2 + (Math.random() - 0.5) * (active ? 16 : 12)
        points.push({ x: curX, y: curY })
        while (curX < width - 2) {
          curX += 7 + Math.random() * 11
          curY += (Math.random() - 0.5) * (active ? 18 : 14)
          points.push({ x: curX, y: curY })
        }
        lines.push({ points, life: active ? 16 : 18, maxLife: active ? 16 : 18 })
      }
    }
    ctx.lineWidth = active ? 2.6 : 2.1
    ctx.strokeStyle = '#ffffff'
    ctx.shadowColor = color
    ctx.shadowBlur = active ? 14 : 10
    for (let idx = lines.length - 1; idx >= 0; idx--) {
      const l = lines[idx]
      ctx.beginPath()
      l.points.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x, pt.y)
        else ctx.lineTo(pt.x, pt.y)
      })
      ctx.globalAlpha = l.life / l.maxLife
      ctx.stroke()
      l.life--
      if (l.life <= 0) lines.splice(idx, 1)
    }
  }
  ctx.globalAlpha = 1.0
}
