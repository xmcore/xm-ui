/**
 * DesktopWrapAroundRibbon — 桌面 3D 环绕曲面墙几何与等距网格动力学
 * 1. 严格 1:1 曲面展开等距网格：上下间隙与左右间距恒定相等（默认均为 14px）
 * 2. 槽位身份与电影 ID 强绑定（slot_r{row}_c{col}_m{id}），保证分类切换时海报与数据 100% 极速刷新
 * 3. 水平拖动其余行严格 -1.0 对称反向差动；纵向拖动仅作用于按住的那一列
 * 4. 释放后磁吸吸附（Snap to Grid）整列角步长与整行高步长，频率节奏严格一致，永不参差不齐、绝不重叠
 * 5. 严格遵循单文件 ≤ 300 行架构红线规范
 */
import type { RibbonMediaItem } from './types'

export interface RibbonSlot3D {
  key: string
  item: RibbonMediaItem
  columnIndex: number
  rowIndex: number
  slotIndex: number
  x: number
  y: number
  z: number
  rotY: number
  rotX: number
}

export interface CurvedMeshParams {
  items: RibbonMediaItem[]
  viewportW: number
  viewportH: number
  cardWidth?: number
  cardHeight?: number
  gapX?: number
  gapY?: number
  columns?: number
  windowRect?: { x: number; y: number; width: number; height: number }
}

export function buildCurvedMeshSlots(params: CurvedMeshParams): RibbonSlot3D[] {
  const { items, cardWidth = 134, cardHeight = 201, gapX = 14, gapY = 14, columns, windowRect } = params
  if (!items || items.length === 0) return []

  const winW = windowRect?.width ?? 1200
  const radius = Math.max((winW / 2) * 1.22, 750)
  const arcPitch = cardWidth + gapX
  const autoColumns = Math.max(24, Math.round((2 * Math.PI * radius) / arcPitch))
  const actualColumns = columns || autoColumns
  const angleStep = (2 * Math.PI) / actualColumns
  const rowStep = cardHeight + gapY
  const slots = [-1, 0, 1]
  const nodes: RibbonSlot3D[] = []

  for (let c = 0; c < actualColumns; c++) {
    const angle = c * angleStep
    const lx = Math.sin(angle) * radius
    const lz = Math.cos(angle) * radius
    const rotY = (angle * 180) / Math.PI

    for (let sIdx = 0; sIdx < slots.length; sIdx++) {
      const slot = slots[sIdx]
      const ly = slot * rowStep
      const itemIndex = ((c * slots.length + sIdx) % items.length + items.length) % items.length
      const item = items[itemIndex]
      // 🌟 强绑定位置与影视 ID，确保分类切换时海报图片与数据即刻响应更新
      const slotKey = `slot_r${slot}_c${c}_m${item.id}`

      nodes.push({
        key: slotKey,
        item,
        columnIndex: c,
        rowIndex: slot,
        slotIndex: slot,
        x: lx,
        y: ly,
        z: lz,
        rotY,
        rotX: 0,
      })
    }
  }
  return nodes
}

export function groupSlotsByRow(slots: RibbonSlot3D[]): Map<number, RibbonSlot3D[]> {
  const map = new Map<number, RibbonSlot3D[]>([[-1, []], [0, []], [1, []]])
  for (const s of slots) map.get(s.rowIndex)?.push(s)
  return map
}

export function wrapSlotY(baseY: number, shift: number, totalSpan: number): number {
  const half = totalSpan / 2
  return ((((baseY + shift + totalSpan * 100 + half) % totalSpan) + totalSpan) % totalSpan) - half
}

export function snapToStep(value: number, step: number): number {
  if (step <= 0) return value
  return Math.round(value / step) * step
}

export function hardSnapOffsets(
  rowYaws: Record<number, number>,
  colYs: Map<number, number>,
  angleStep: number,
  rowStep: number
): void {
  for (const r of [-1, 0, 1]) rowYaws[r] = snapToStep(rowYaws[r] || 0, angleStep)
  for (const [c, y] of colYs) colYs.set(c, snapToStep(y, rowStep))
}

export function calcDifferentialRowYaw(
  targetRow: number,
  dx: number,
  startOffsets: Record<number, number>
): Record<number, number> {
  const rad = dx * 0.0024
  const res: Record<number, number> = { [-1]: 0, [0]: 0, [1]: 0 }
  for (const r of [-1, 0, 1]) res[r] = r === targetRow ? (startOffsets[r] || 0) + rad : (startOffsets[r] || 0) - rad
  return res
}

export function calcDifferentialColY(
  targetCol: number,
  dy: number,
  startOffsets: Map<number, number>,
  totalCols: number
): Map<number, number> {
  const res = new Map<number, number>()
  for (let c = 0; c < totalCols; c++) {
    const base = startOffsets.get(c) || 0
    res.set(c, c === targetCol ? base + dy * 1.15 : base)
  }
  return res
}

export function computeSnapTargets(
  rowYaws: Record<number, number>,
  colYs: Map<number, number>,
  angleStep: number,
  rowStep: number
): { targetRowYaws: Record<number, number>; targetColYs: Map<number, number> } {
  const targetRowYaws: Record<number, number> = { [-1]: 0, [0]: 0, [1]: 0 }
  for (const r of [-1, 0, 1]) targetRowYaws[r] = snapToStep(rowYaws[r] || 0, angleStep)
  const targetColYs = new Map<number, number>()
  for (const [c, y] of colYs) targetColYs.set(c, snapToStep(y, rowStep))
  return { targetRowYaws, targetColYs }
}

export function stepSnapLerp(
  rowYaws: Record<number, number>,
  targetRowYaws: Record<number, number>,
  colYs: Map<number, number>,
  targetColYs: Map<number, number>
): boolean {
  let maxYawDiff = 0, maxYDiff = 0
  for (const r of [-1, 0, 1]) {
    const d = (targetRowYaws[r] || 0) - (rowYaws[r] || 0)
    rowYaws[r] += d * 0.22
    maxYawDiff = Math.max(maxYawDiff, Math.abs(d))
  }
  for (const [c, tgtY] of targetColYs) {
    const cur = colYs.get(c) || 0
    const d = tgtY - cur
    colYs.set(c, cur + d * 0.22)
    maxYDiff = Math.max(maxYDiff, Math.abs(d))
  }
  return maxYawDiff < 0.0002 && maxYDiff < 0.2
}

export type RibbonNode3D = RibbonSlot3D
export const computeWrapAroundNodes = buildCurvedMeshSlots as any
