/** 中部纤维场（无左右端口 · 无上下壳线） */

const CX = 512
const CY = 512
const NORM = 520

function norm(x: number, y: number): { x: number; y: number } {
  return { x: (x - CX) / NORM, y: -(y - CY) / NORM }
}

function pinch(t: number) {
  const d = Math.abs(t - 0.5) * 2
  return 0.24 + 0.76 * Math.pow(d, 0.68)
}

function spreadAt(t: number) {
  return 178 * pinch(t)
}

function edgeFade(t: number) {
  const m = Math.min(t / 0.14, (1 - t) / 0.14, 1)
  return Math.max(0, m)
}

function tunnelFilament(lane: number, samples = 30): { x: number; y: number }[] {
  const x0 = 368
  const x1 = 656
  const pts: { x: number; y: number }[] = []
  for (let s = 0; s <= samples; s++) {
    const t = s / samples
    const x = x0 + (x1 - x0) * t
    const wobble = Math.sin(t * Math.PI * 7 + lane * 2.4) * 1.6 * (1 - Math.abs(lane))
    const y = CY + lane * spreadAt(t) * edgeFade(t) + wobble
    pts.push(norm(x, y))
  }
  return pts
}

export function sampleStealthConduitMainFlow(): { x: number; y: number }[] {
  return tunnelFilament(0, 36)
}

export function sampleStealthLogoRings(): { x: number; y: number }[][] {
  const filaments: { x: number; y: number }[][] = []
  const lanes = 21
  for (let li = 0; li <= lanes; li++) {
    const lane = -1 + (2 * li) / lanes
    filaments.push(tunnelFilament(lane))
  }
  return filaments
}

export function sampleStealthLogoGlyphs(): { x: number; y: number }[] {
  return tunnelFilament(0, 40)
}
