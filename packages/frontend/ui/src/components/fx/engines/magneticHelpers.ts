export interface MagParticle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  g: number
  b: number
  speed: number
  life: number
  maxLife: number
}

export const PARTICLE_COUNT = 6000

export function computeMagGradientField(
  w: number, h: number, cellSize: number, imgData: ImageData | null,
): { gridW: number; gridH: number; field: Float32Array; edgePoints: [number, number][] } {
  const gridW = Math.floor(w / cellSize), gridH = Math.floor(h / cellSize)
  const field = new Float32Array(gridW * gridH * 6)
  const edgePoints: [number, number][] = []
  if (!imgData) return { gridW, gridH, field, edgePoints }
  const d = imgData.data
  for (let gy = 0; gy < gridH; gy++) {
    for (let gx = 0; gx < gridW; gx++) {
      const cx = gx * cellSize + Math.floor(cellSize / 2), cy = gy * cellSize + Math.floor(cellSize / 2)
      const cellIdx = (gy * gridW + gx) * 6
      const x0 = Math.max(0, cx - 2), x1 = Math.min(w - 1, cx + 2)
      const y0 = Math.max(0, cy - 2), y1 = Math.min(h - 1, cy + 2)
      const iCenter = (cy * w + cx) * 4, iLeft = (cy * w + x0) * 4, iRight = (cy * w + x1) * 4
      const iUp = (y0 * w + cx) * 4, iDown = (y1 * w + cx) * 4
      const gradX = (d[iRight] + d[iRight + 1] + d[iRight + 2] - d[iLeft] - d[iLeft + 1] - d[iLeft + 2]) / 3
      const gradY = (d[iDown] + d[iDown + 1] + d[iDown + 2] - d[iUp] - d[iUp + 1] - d[iUp + 2]) / 3
      const mag = Math.hypot(gradX, gradY), len = mag || 1
      field[cellIdx] = -gradY / len; field[cellIdx + 1] = gradX / len; field[cellIdx + 2] = mag
      field[cellIdx + 3] = d[iCenter] || 120; field[cellIdx + 4] = d[iCenter + 1] || 180; field[cellIdx + 5] = d[iCenter + 2] || 250
      if (mag > 16 && edgePoints.length < 3500) edgePoints.push([cx, cy])
    }
  }
  return { gridW, gridH, field, edgePoints }
}

export function drawMagneticFallbackBg(imgCtx: CanvasRenderingContext2D, w: number, h: number) {
  const g = imgCtx.createLinearGradient(0, 0, w, h)
  g.addColorStop(0, '#0f172a'); g.addColorStop(0.5, '#1e1b4b'); g.addColorStop(1, '#312e81')
  imgCtx.fillStyle = g; imgCtx.fillRect(0, 0, w, h)
  const rg = imgCtx.createRadialGradient(w * 0.5, h * 0.5, 10, w * 0.5, h * 0.5, w * 0.4)
  rg.addColorStop(0, 'rgba(56, 189, 248, 0.4)'); rg.addColorStop(1, 'transparent')
  imgCtx.fillStyle = rg; imgCtx.fillRect(0, 0, w, h)
}
