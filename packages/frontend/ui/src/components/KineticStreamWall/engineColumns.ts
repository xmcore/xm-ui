import type { ColumnState } from './types'

export function rebuildStreamColumns(
  oldCols: ColumnState[],
  numCols: number,
  rowPitch: number,
  baseSpeed: number,
  alternate: boolean,
): ColumnState[] {
  const cols: ColumnState[] = []
  for (let i = 0; i < numCols; i++) {
    const dir = alternate ? (i % 2 === 0 ? 1 : -1) : 1
    const existing = oldCols[i]
    cols.push({
      offsetY: existing ? existing.offsetY : (i * 97) % (rowPitch * 10),
      currentSpeed: existing ? existing.currentSpeed : baseSpeed * dir,
      targetSpeed: baseSpeed * dir,
      direction: dir,
    })
  }
  return cols
}
