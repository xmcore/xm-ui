export interface VioletFlower {
  x: number
  y: number
  baseX: number
  baseY: number
  scale: number
  layer: number
  rotation: number
  petalCount: number
  colorBase: string
  colorTip: string
  centerColor: string
  swayPhase: number
  swaySpeed: number
  vx: number
  vy: number
}

export interface FloatingPetal {
  x: number
  y: number
  vx: number
  vy: number
  rotation: number
  rotSpeed: number
  scale: number
  opacity: number
  color: string
}

const VIOLET_PALETTE = [
  { base: '#7e22ce', tip: '#c084fc', center: '#3b0764' },
  { base: '#a21caf', tip: '#f472b6', center: '#701a75' },
  { base: '#9333ea', tip: '#e879f9', center: '#581c87' },
  { base: '#6b21a8', tip: '#d8b4fe', center: '#3b0764' },
]

export function generateVioletBlooms(w: number, h: number): { flowers: VioletFlower[]; floatingPetals: FloatingPetal[] } {
  const flowers: VioletFlower[] = []
  const floatingPetals: FloatingPetal[] = []
  const count = Math.min(420, Math.max(220, Math.floor((w * h) / 2800)))
  for (let i = 0; i < count; i++) {
    const layer = i % 10 < 3 ? 0 : i % 10 < 8 ? 1 : 2
    const scale = layer === 0 ? 0.45 + Math.random() * 0.2 : layer === 1 ? 0.75 + Math.random() * 0.35 : 1.2 + Math.random() * 0.4
    const x = Math.random() * (w + 40) - 20
    const y = Math.random() * (h + 40) - 20
    const pal = VIOLET_PALETTE[Math.floor(Math.random() * VIOLET_PALETTE.length)]
    flowers.push({
      x, y, baseX: x, baseY: y, scale, layer,
      rotation: Math.random() * Math.PI * 2, petalCount: 5,
      colorBase: pal.base, colorTip: pal.tip, centerColor: pal.center,
      swayPhase: Math.random() * Math.PI * 2, swaySpeed: 0.012 + Math.random() * 0.015,
      vx: 0, vy: 0,
    })
  }
  flowers.sort((a, b) => a.layer - b.layer || a.scale - b.scale)
  for (let p = 0; p < 28; p++) {
    floatingPetals.push({
      x: Math.random() * w, y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.8, vy: 0.3 + Math.random() * 0.7,
      rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.05,
      scale: 0.5 + Math.random() * 0.8, opacity: 0.4 + Math.random() * 0.5,
      color: VIOLET_PALETTE[Math.floor(Math.random() * VIOLET_PALETTE.length)].tip,
    })
  }
  return { flowers, floatingPetals }
}

export function drawSingleVioletFlower(ctx: CanvasRenderingContext2D, f: VioletFlower) {
  ctx.save()
  ctx.translate(f.x, f.y)
  ctx.rotate(f.rotation)
  ctx.scale(f.scale, f.scale)
  const petalR = 15
  for (let p = 0; p < f.petalCount; p++) {
    ctx.save()
    ctx.rotate((p / f.petalCount) * Math.PI * 2)
    const grad = ctx.createLinearGradient(0, 0, 0, -petalR * 1.5)
    grad.addColorStop(0, f.colorBase)
    grad.addColorStop(0.7, f.colorTip)
    grad.addColorStop(1, '#ffffff')
    ctx.fillStyle = grad
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(-petalR * 0.5, -petalR * 0.7, -petalR * 0.7, -petalR * 1.3, -petalR * 0.25, -petalR * 1.5)
    ctx.lineTo(0, -petalR * 1.3)
    ctx.lineTo(petalR * 0.25, -petalR * 1.5)
    ctx.bezierCurveTo(petalR * 0.7, -petalR * 1.3, petalR * 0.5, -petalR * 0.7, 0, 0)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }
  ctx.fillStyle = f.centerColor
  ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#fef08a'
  ctx.beginPath(); ctx.arc(0, 0, 2, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}
