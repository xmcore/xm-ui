/**
 * @file ChronoMultiTierEngine.ts
 * @description 时空星盘多阶分形逐级变焦核心数学与自适应视窗动力学引擎
 * 提供 Tier 1 (360° 全局环) -> Tier 2 (局部高精弧面) -> Tier 3 (微米逐帧精雕) 的极坐标变换与动态自适应收缩算子
 * 严格遵循单文件 ≤ 300 行死锁红线与无外部臃肿依赖标准
 */

import type { RingFilmstripFrame } from './ChronoDialTypes'

export interface SectorArcItem {
  frame: RingFilmstripFrame
  angle: number
  x: number
  y: number
  deg: number
}

export interface LaserGuideRays {
  sourceX: number
  sourceY: number
  startTargetX: number
  startTargetY: number
  endTargetX: number
  endTargetY: number
  pathD: string
}

/** 获取指定变焦阶层的全局自适应缩放比 (物理光圈呼吸收缩模型，彻底防止超出屏幕) */
export function getTierAdaptiveScale(level: 1 | 2 | 3): number {
  switch (level) {
    case 3:
      return 0.70 // 第 3 圈微米逐帧：中心透镜与主环平滑收缩至 70%
    case 2:
      return 0.84 // 第 2 圈局部高精：收缩至 84%
    case 1:
    default:
      return 1.0 // 常规态：100% 铺满视野
  }
}

/** 计算扇形弧面上均匀分布的帧坐标阵列 */
export function computeSectorItems(
  cx: number,
  cy: number,
  radius: number,
  centerAngle: number,
  spanRad: number,
  frames: RingFilmstripFrame[]
): SectorArcItem[] {
  if (!frames || frames.length === 0) return []
  const count = frames.length
  const halfSpan = spanRad / 2
  const startA = centerAngle - halfSpan
  const step = count > 1 ? spanRad / (count - 1) : 0

  return frames.map((frame, i) => {
    const angle = count > 1 ? startA + step * i : centerAngle
    const x = cx + radius * Math.cos(angle)
    const y = cy + radius * Math.sin(angle)
    const deg = (angle * 180) / Math.PI + 90
    return { frame, angle, x, y, deg }
  })
}

/** 计算由父级卡片向外发射至子级扇面两端的全息激光导引线光栅路径 */
export function computeLaserGuideRays(
  sourceX: number,
  sourceY: number,
  targetRadius: number,
  cx: number,
  cy: number,
  centerAngle: number,
  spanRad: number
): LaserGuideRays {
  const half = spanRad / 2
  const startA = centerAngle - half
  const endA = centerAngle + half

  const startTargetX = cx + targetRadius * Math.cos(startA)
  const startTargetY = cy + targetRadius * Math.sin(startA)
  const endTargetX = cx + targetRadius * Math.cos(endA)
  const endTargetY = cy + targetRadius * Math.sin(endA)

  // 生成双翼展开全息光锥扇形几何路径
  const pathD = `M ${sourceX.toFixed(1)} ${sourceY.toFixed(1)} L ${startTargetX.toFixed(1)} ${startTargetY.toFixed(1)} A ${targetRadius.toFixed(1)} ${targetRadius.toFixed(1)} 0 0 1 ${endTargetX.toFixed(1)} ${endTargetY.toFixed(1)} Z`

  return {
    sourceX,
    sourceY,
    startTargetX,
    startTargetY,
    endTargetX,
    endTargetY,
    pathD,
  }
}
