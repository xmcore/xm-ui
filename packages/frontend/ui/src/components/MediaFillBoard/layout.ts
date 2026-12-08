/** 格子数含待上传格。1 格铺满，2～4 格一行均分，再多则按平方根分行铺满。 */
export function mediaFillShape(slots: number): { cols: number; rows: number } {
  const count = Math.max(1, slots)
  if (count <= 4) return { cols: count, rows: 1 }
  const cols = Math.ceil(Math.sqrt(count))
  return { cols, rows: Math.ceil(count / cols) }
}
