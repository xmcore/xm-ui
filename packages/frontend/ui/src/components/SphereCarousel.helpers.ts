export interface SphereGridPoint<T> {
  item: T
  lat: number
  lon: number
}

/**
 * 🌌 全天球壮丽星河矩阵：13 层精密纬度分布，满天星宿覆盖 208 个应用舱体
 * 配合无模糊渲染与图片解码减负，视觉极其壮观震撼，同时滚轮缩放 0 秒秒开无黑块
 */
export function buildSphereGrid<T>(items: T[]): SphereGridPoint<T>[] {
  if (!items || items.length === 0) return []
  const lats = [-72, -60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60, 72]
  const res: SphereGridPoint<T>[] = []
  let idx = 0

  lats.forEach((lat, r) => {
    const rowCols = Math.max(6, Math.round(22 * Math.cos((lat * Math.PI) / 180)))
    const offset = r % 2 === 0 ? 0 : 360 / rowCols / 2

    for (let c = 0; c < rowCols; c++) {
      res.push({
        item: items[idx % items.length],
        lat,
        lon: c * (360 / rowCols) + offset,
      })
      idx++
    }
  })
  return res
}
