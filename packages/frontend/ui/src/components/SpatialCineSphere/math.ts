/**
 * SpatialCineSphere — 3D 球面几何数学与投影算法
 * 严格遵循单文件 ≤ 300 行规范
 */
import type { CineSphereItem, SpatialHitBoxPayload } from './types'

export interface SphereNodeTransform {
  item: CineSphereItem
  x: number
  y: number
  z: number
  rotY: number
  rotX: number
  scale: number
  opacity: number
  isFront: boolean
}

/**
 * 斐波那契黄金分割球面排布算法
 * 将 N 个影视封面均匀排布在以原点为中心的球面上，并计算向外切向朝向角
 */
export function computeFibonacciSphereNodes(
  items: CineSphereItem[],
  radius: number,
  globalYawDeg: number,
  globalPitchDeg: number
): SphereNodeTransform[] {
  const n = items.length
  if (n === 0) return []

  const phi = Math.PI * (3 - Math.sqrt(5)) // 黄金角 ≈ 2.399963 rad
  const yawRad = (globalYawDeg * Math.PI) / 180
  const pitchRad = (globalPitchDeg * Math.PI) / 180

  const cosYaw = Math.cos(yawRad)
  const sinYaw = Math.sin(yawRad)
  const cosPitch = Math.cos(pitchRad)
  const sinPitch = Math.sin(pitchRad)

  return items.map((item, i) => {
    // 基础单位球面坐标 (y从 1 到 -1)
    const baseUnitY = n === 1 ? 0 : 1 - (i / (n - 1)) * 2
    const radiusAtY = Math.sqrt(Math.max(0, 1 - baseUnitY * baseUnitY))
    const theta = phi * i

    const baseX = Math.cos(theta) * radiusAtY
    const baseY = baseUnitY
    const baseZ = Math.sin(theta) * radiusAtY

    // 全局偏航 (Yaw，绕 Y 轴旋转)
    const x1 = baseX * cosYaw - baseZ * sinYaw
    const y1 = baseY
    const z1 = baseX * sinYaw + baseZ * cosYaw

    // 全局俯仰 (Pitch，绕 X 轴旋转)
    const x2 = x1
    const y2 = y1 * cosPitch - z1 * sinPitch
    const z2 = y1 * sinPitch + z1 * cosPitch

    const finalX = x2 * radius
    const finalY = y2 * radius
    const finalZ = z2 * radius

    // 朝向外法线的切面旋转角度
    const cardRotY = Math.atan2(x2, z2) * (180 / Math.PI)
    const cardRotX = -Math.asin(Math.max(-1, Math.min(1, y2))) * (180 / Math.PI)

    // 迎面度：z2 > 0 为靠近观察者，z2 < 0 为球体后半球
    const isFront = z2 > -0.15
    const depthFactor = (z2 + 1) / 2 // 0 ~ 1
    const opacity = isFront ? 0.35 + depthFactor * 0.65 : 0.08
    const scale = isFront ? 0.85 + depthFactor * 0.35 : 0.65

    return {
      item,
      x: finalX,
      y: finalY,
      z: finalZ,
      rotY: cardRotY,
      rotX: cardRotX,
      scale,
      opacity,
      isFront,
    }
  })
}

/**
 * 从前端渲染的 DOM 元素节点生成供 Rust WM_NCHITTEST 穿透检测的空间热区 Payload
 */
export function extractHitBoxesFromDoms(
  elements: Map<string | number, HTMLElement>,
  clientRectOffset = { x: 0, y: 0 }
): SpatialHitBoxPayload[] {
  const hitboxes: SpatialHitBoxPayload[] = []

  elements.forEach((el, id) => {
    if (!el || !el.isConnected) return
    const rect = el.getBoundingClientRect()
    // 过滤离开视口或过小的元素
    if (rect.width <= 2 || rect.height <= 2) return

    hitboxes.push({
      type: 'rect',
      id: String(id),
      x: rect.left + clientRectOffset.x,
      y: rect.top + clientRectOffset.y,
      width: rect.width,
      height: rect.height,
    })
  })

  return hitboxes
}
