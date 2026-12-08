export interface WaveContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  color: string
  colorRgb: string
  active?: boolean
}

export function drawWaves(type: string, step: number, c: WaveContext) {
  const { ctx, width, height, color, colorRgb, active = false } = c

  ctx.lineWidth = type === 'tsunami' ? (active ? 3.5 : 2.6) : (active ? 2.6 : 1.9)
  ctx.strokeStyle = color
  ctx.shadowColor = color
  ctx.shadowBlur = active ? 12 : 8

  const waves = type === 'tsunami' ? 2 : (type === 'water' ? 3 : 2)
  const ampScale = active ? 1.5 : 1.1
  for (let w = 0; w < waves; w++) {
    ctx.beginPath()
    const speed = (w + 1) * (active ? 0.065 : 0.04)
    const amplitude = (type === 'tsunami' ? (10 + w * 4) : (type === 'water' ? (6 + w * 2) : (4 + w * 2))) * ampScale
    const freq = type === 'tsunami' ? 0.022 : (type === 'current' ? 0.045 : 0.03)
    const centerY = type === 'tsunami' ? (height * 0.68 - Math.sin(step * 0.02) * (active ? 6 : 3.5)) : (height / 2)

    ctx.globalAlpha = active ? 0.96 : 0.86
    for (let x = 0; x < width; x += 4) {
      const y = centerY + Math.sin(x * freq + step * speed) * amplitude
      if (x === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }

    if (type === 'tsunami') {
      ctx.lineTo(width, height)
      ctx.lineTo(0, height)
      ctx.fillStyle = `rgba(${colorRgb}, ${active ? 0.38 : 0.25})`
      ctx.fill()
    }
    ctx.stroke()

    if (type === 'current') {
      const pulseX = ((step * (4 + w * 2)) % (width + 20)) - 10
      const pulseY = centerY + Math.sin(pulseX * freq + step * speed) * amplitude
      ctx.beginPath()
      ctx.arc(pulseX, pulseY, active ? 2.6 : 2.0, 0, Math.PI * 2)
      ctx.fillStyle = '#ffffff'
      ctx.globalAlpha = active ? 0.98 : 0.85
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1.0
}
