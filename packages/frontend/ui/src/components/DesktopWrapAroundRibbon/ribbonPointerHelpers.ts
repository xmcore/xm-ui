import type { RibbonMediaItem } from './types'
import type { CurvedMeshSlot } from './curvePhysics'

export function resolveSlotFromPointer(
  e: PointerEvent,
  slots: CurvedMeshSlot[],
): { slot: { row: number; col: number } | null; item: RibbonMediaItem | null } {
  const el = (e.target as HTMLElement | null)?.closest?.('[data-column]') as HTMLElement | null
  if (!el) return { slot: null, item: null }
  const col = Number(el.getAttribute('data-column'))
  const row = Number(el.getAttribute('data-row'))
  if (!Number.isFinite(col) || !Number.isFinite(row)) return { slot: null, item: null }
  const hit = slots.find((s) => s.columnIndex === col && s.rowIndex === row)
  return { slot: { row, col }, item: hit ? hit.item : null }
}

export function getRibbonGridMetrics(slots: CurvedMeshSlot[], cardH: number) {
  const totalCols = slots.length ? Math.max(...slots.map((s) => s.columnIndex)) + 1 : 24
  return { totalCols, angleStep: (2 * Math.PI) / totalCols, rowStep: cardH + 14 }
}

export function togglePointerCapture(el: HTMLElement | undefined, pointerId: number, capture: boolean) {
  try {
    if (!el) return
    if (capture && !el.hasPointerCapture(pointerId)) el.setPointerCapture(pointerId)
    else if (!capture && el.hasPointerCapture(pointerId)) el.releasePointerCapture(pointerId)
  } catch {}
}
