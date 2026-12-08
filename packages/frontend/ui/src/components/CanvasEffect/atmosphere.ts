export interface AtmosphereContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  color: string
  colorRgb: string
  active?: boolean
}

export function drawAtmosphere(type: string, step: number, c: AtmosphereContext) {
  const { ctx, width, height, color, colorRgb, active = false } = c

  if (type === 'tornado') {
    ctx.lineWidth = active ? 2.0 : 1.5
    ctx.strokeStyle = color
    ctx.shadowColor = color
    ctx.shadowBlur = active ? 10 : 7
    ctx.globalAlpha = active ? 0.92 : 0.72
    const cx = width / 2
    for (let y = 4; y < height - 4; y += active ? 3 : 4) {
      const scale = (y / height) * 0.75 + 0.25
      const radX = (active ? 18 : 14) * scale
      const radY = (active ? 4 : 3.2) * scale
      const shiftX = Math.sin(y * 0.08 + step * (active ? 0.16 : 0.09)) * radX * 0.65
      ctx.beginPath()
      ctx.ellipse(cx + shiftX, y, radX, radY, 0, 0, Math.PI * 2)
      ctx.stroke()
    }
  } else if (type === 'cloud') {
    ctx.shadowBlur = active ? 16 : 12
    ctx.shadowColor = color
    for (let i = 0; i < (active ? 4 : 3); i++) {
      const cx = width * (0.2 + i * 0.22) + Math.sin(step * (active ? 0.03 : 0.015) + i * 1.4) * (active ? 16 : 12)
      const cy = height / 2 + Math.cos(step * (active ? 0.035 : 0.018) + i) * (active ? 6 : 4)
      const radius = active ? 26 + i * 5 : 22 + i * 4
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius)
      grad.addColorStop(0, `rgba(${colorRgb}, ${active ? 0.65 : 0.45})`)
      grad.addColorStop(1, 'rgba(0,0,0,0)')
      ctx.fillStyle = grad
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1.0
}
