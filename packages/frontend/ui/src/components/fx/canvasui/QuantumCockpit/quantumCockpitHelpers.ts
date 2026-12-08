export type CockpitVariant = 'hex' | 'warp'
export type CockpitTheme = 'blue' | 'emerald'

export interface QuantumCockpitOptions {
  variant?: CockpitVariant
  theme?: CockpitTheme
  isProcessing?: boolean
  interactive?: boolean
}

export interface Stardust {
  x: number
  y: number
  size: number
  alpha: number
  pulseSpeed: number
  driftSpeed: number
}

export function createCockpitStardust(w: number, h: number, count = 90): Stardust[] {
  const list: Stardust[] = []
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * w, y: Math.random() * h,
      size: Math.random() * 1.6 + 0.6, alpha: Math.random() * 0.5 + 0.15,
      pulseSpeed: Math.random() * 0.003 + 0.001,
      driftSpeed: (Math.random() * 0.15 + 0.05) * (Math.random() > 0.5 ? 1 : -1),
    })
  }
  return list
}

export function drawCockpitAtmosphere(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cx: number,
  cy: number,
  theme: CockpitTheme,
) {
  const maxDim = Math.max(w, h)
  const nebulaGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, maxDim * 0.72)
  if (theme === 'blue') {
    nebulaGrad.addColorStop(0, 'rgba(239, 246, 255, 1)')
    nebulaGrad.addColorStop(0.45, 'rgba(219, 234, 254, 0.55)')
  } else {
    nebulaGrad.addColorStop(0, 'rgba(236, 253, 245, 1)')
    nebulaGrad.addColorStop(0.45, 'rgba(209, 250, 229, 0.55)')
  }
  nebulaGrad.addColorStop(0.8, 'rgba(248, 250, 252, 0.95)')
  nebulaGrad.addColorStop(1, '#ffffff')
  ctx.fillStyle = nebulaGrad
  ctx.fillRect(0, 0, w, h)
}
