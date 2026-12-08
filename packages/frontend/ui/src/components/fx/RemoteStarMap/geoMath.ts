import * as THREE from 'three'

/** 纬度经度 → 球面坐标（Y 轴向上，经度 0 在 +Z） */
export function latLngToVector3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lng + 180) * (Math.PI / 180)
  const x = -radius * Math.sin(phi) * Math.cos(theta)
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)
  return new THREE.Vector3(x, y, z)
}

/** 大圆弧采样（抬升高度避免扎进地表） */
export function greatCirclePoints(
  from: THREE.Vector3,
  to: THREE.Vector3,
  radius: number,
  segments = 48,
  lift = 0.18
): THREE.Vector3[] {
  const a = from.clone().normalize()
  const b = to.clone().normalize()
  const points: THREE.Vector3[] = []
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    const p = new THREE.Vector3().copy(a).lerp(b, t).normalize()
    const arch = Math.sin(Math.PI * t) * lift
    p.multiplyScalar(radius * (1 + arch))
    points.push(p)
  }
  return points
}

/** 局域网节点：绕本机锚点做近场小环排布 */
export function lanOrbitPosition(
  host: THREE.Vector3,
  index: number,
  total: number,
  radius: number
): THREE.Vector3 {
  const n = Math.max(total, 1)
  const angle = (index / n) * Math.PI * 2
  const up = host.clone().normalize()
  const ref = Math.abs(up.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
  const tangent = new THREE.Vector3().crossVectors(up, ref).normalize()
  const bitangent = new THREE.Vector3().crossVectors(up, tangent).normalize()
  const ringR = radius * 0.08
  return up
    .clone()
    .multiplyScalar(radius * 1.04)
    .add(tangent.multiplyScalar(Math.cos(angle) * ringR))
    .add(bitangent.multiplyScalar(Math.sin(angle) * ringR))
}

/** 解析 CSS 颜色为 Three Color；失败回落品牌青蓝 */
export function parseBrandColor(input?: string): THREE.Color {
  try {
    if (input && /^#?[0-9a-fA-F]{6}$/.test(input.replace('#', ''))) {
      return new THREE.Color(input.startsWith('#') ? input : `#${input}`)
    }
  } catch {
    /* fallthrough */
  }
  return new THREE.Color('#0ea5e9')
}
