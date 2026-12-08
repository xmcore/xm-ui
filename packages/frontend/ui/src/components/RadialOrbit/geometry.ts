/**
 * 同心轨道几何。远控法宝参数圈与长按功能圈共用。
 * 角度 0 在右侧，顺时针为正，和屏幕 y 轴向下一致。
 */

export interface OrbitSector {
  outer: number
  inner: number
  from: number
  sweep: number
}

export interface OrbitSlot {
  angle: number
  diameter: number
  sector: OrbitSector
}

export function tangentDeg(angle: number) {
  let rot = angle + 90
  rot = ((rot % 360) + 360) % 360
  if (rot > 180) rot -= 360
  if (rot > 90) rot -= 180
  if (rot < -90) rot += 180
  return rot
}

export function onRingStyle(angle: number, diameter: number) {
  const rad = (angle * Math.PI) / 180
  const radius = diameter / 2
  return {
    left: `${50 + Math.cos(rad) * radius}%`,
    top: `${50 + Math.sin(rad) * radius}%`,
    transform: `translate(-50%, -50%) rotate(${tangentDeg(angle)}deg)`,
  }
}

function xy(angle: number, radius: number): [number, number] {
  const rad = (angle * Math.PI) / 180
  return [50 + Math.cos(rad) * radius, 50 + Math.sin(rad) * radius]
}

function fillet(radius: number, from: [number, number], to: [number, number], center: [number, number]) {
  const a1 = Math.atan2(from[1] - center[1], from[0] - center[0])
  const a2 = Math.atan2(to[1] - center[1], to[0] - center[0])
  let delta = a2 - a1
  while (delta > Math.PI) delta -= Math.PI * 2
  while (delta < -Math.PI) delta += Math.PI * 2
  return `A ${radius} ${radius} 0 0 ${delta > 0 ? 1 : 0} ${to[0]} ${to[1]}`
}

/** 一整圈玻璃环。外圆顺时针、内圆逆时针，中间镂空。 */
function ringPath(outer: number, inner: number) {
  const band = (radius: number, sweepFlag: 0 | 1) =>
    `M ${50 + radius} 50 A ${radius} ${radius} 0 1 ${sweepFlag} ${50 - radius} 50 A ${radius} ${radius} 0 1 ${sweepFlag} ${50 + radius} 50`
  return `${band(outer / 2, 1)} ${band(inner / 2, 0)}`
}

/** 扇环贴住两条圆线，四个角做小圆角。坐标系 0–100。一项时扫过整圈。 */
export function sectorPath(outer: number, inner: number, from: number, sweep: number) {
  if (sweep >= 359) return ringPath(outer, inner)
  const rOut = outer / 2
  const rIn = inner / 2
  const corner = Math.min(1.15, (rOut - rIn) * 0.42)
  const dOut = (Math.asin(Math.min(1, corner / (rOut - corner))) * 180) / Math.PI
  const dIn = (Math.asin(Math.min(1, corner / (rIn + corner))) * 180) / Math.PI
  const a0 = from
  const a1 = from + sweep
  const largeOut = sweep - dOut * 2 > 180 ? 1 : 0
  const largeIn = sweep - dIn * 2 > 180 ? 1 : 0
  const cos = (deg: number) => Math.cos((deg * Math.PI) / 180)
  const oStart = xy(a0 + dOut, rOut)
  const oEnd = xy(a1 - dOut, rOut)
  const iEnd = xy(a1 - dIn, rIn)
  const iStart = xy(a0 + dIn, rIn)
  const ray = (angle: number, radius: number) => xy(angle, radius)
  const endOut = ray(a1, (rOut - corner) * cos(dOut))
  const endIn = ray(a1, (rIn + corner) * cos(dIn))
  const startIn = ray(a0, (rIn + corner) * cos(dIn))
  const startOut = ray(a0, (rOut - corner) * cos(dOut))
  return [
    `M ${oStart[0]} ${oStart[1]}`,
    `A ${rOut} ${rOut} 0 ${largeOut} 1 ${oEnd[0]} ${oEnd[1]}`,
    fillet(corner, oEnd, endOut, xy(a1 - dOut, rOut - corner)),
    `L ${endIn[0]} ${endIn[1]}`,
    fillet(corner, endIn, iEnd, xy(a1 - dIn, rIn + corner)),
    `A ${rIn} ${rIn} 0 ${largeIn} 0 ${iStart[0]} ${iStart[1]}`,
    fillet(corner, iStart, startIn, xy(a0 + dIn, rIn + corner)),
    `L ${startOut[0]} ${startOut[1]}`,
    fillet(corner, startOut, oStart, xy(a0 + dOut, rOut - corner)),
    'Z',
  ].join(' ')
}

/**
 * 按时长从短到长：短的靠内圈，长的靠外圈。
 * 一项在正上方；多项从正上方起均分一圈。
 */
export function layoutHoldOrbit(count: number): { rings: number[]; slots: OrbitSlot[] } {
  const n = Math.max(1, Math.floor(count))
  const rings: number[] = []
  const slots: OrbitSlot[] = []
  for (let i = 0; i < n; i++) {
    const outer = n === 1 ? 82 : 90 - (n - 1 - i) * 14
    const inner = outer - (n === 1 ? 14 : 12)
    rings.push(outer, inner)
    const sweep = n === 1 ? 360 : Math.min(120, 300 / n)
    const angle = -90 + (360 / n) * i
    slots.push({
      angle,
      diameter: (outer + inner) / 2,
      sector: { outer, inner, from: n === 1 ? -90 : angle - sweep / 2, sweep },
    })
  }
  return { rings, slots }
}
