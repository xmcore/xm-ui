import type { KineticStreamItem } from './types'

export interface ColumnState {
  offsetY: number
  currentSpeed: number
  targetSpeed: number
  direction: number
}

export function updatePhysics(
  columns: ColumnState[],
  baseSpeed: number,
  numRows: number,
  rowPitch: number,
  hoveredCol: number,
  dt: number
) {
  for (let i = 0; i < columns.length; i++) {
    const col = columns[i]
    const isHoveredCol = i === hoveredCol
    const target = isHoveredCol ? 0 : baseSpeed * col.direction
    col.currentSpeed += (target - col.currentSpeed) * 0.08 * dt
    col.offsetY += col.currentSpeed * dt
  }
}

export function pickHitItem(
  mouseX: number,
  mouseY: number,
  cx: number,
  cy: number,
  angleDeg: number,
  cardW: number,
  cardH: number,
  numCols: number,
  colPitch: number,
  rowPitch: number,
  columns: ColumnState[],
  items: KineticStreamItem[]
): { col: number; row: number; item: KineticStreamItem | null } {
  if (!items || items.length === 0) return { col: -1, row: -1, item: null }

  const angleRad = -angleDeg * (Math.PI / 180)
  const dx = mouseX - cx
  const dy = mouseY - cy
  const cos = Math.cos(angleRad)
  const sin = Math.sin(angleRad)
  const rx = dx * cos + dy * sin
  const ry = -dx * sin + dy * cos

  const colOrigin = -(numCols * colPitch) / 2
  const colIndex = Math.floor((rx - colOrigin) / colPitch)
  if (colIndex < 0 || colIndex >= numCols) return { col: -1, row: -1, item: null }

  const colLeft = colOrigin + colIndex * colPitch
  const relX = rx - colLeft
  if (relX < 0 || relX > cardW) return { col: -1, row: -1, item: null }

  const colState = columns[colIndex]
  if (!colState) return { col: -1, row: -1, item: null }

  // 严格依据列当前 Y 偏移计算精确的槽位索引 (slotIndex)，彻底消除卡片跳变
  const relYOnCol = ry - colState.offsetY
  const slotIndex = Math.floor(relYOnCol / rowPitch)
  const cardY = slotIndex * rowPitch + colState.offsetY
  const relY = ry - cardY
  if (relY < 0 || relY > cardH) return { col: -1, row: -1, item: null }

  const hash = Math.abs(colIndex * 31 + slotIndex * 17)
  const targetItem = items[hash % items.length] || null
  return {
    col: colIndex,
    row: slotIndex,
    item: targetItem,
  }
}
