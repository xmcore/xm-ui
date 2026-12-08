/**
 * fiberSimulation.ts — 3D 地面视角中心旋转控制圆盘与全屏拟真玻璃光纤动力学引擎
 * 模拟界面中央自转全息控制圆盘、四面八方贴地平铺至容器边界的柔韧光纤
 * 严格遵循单文件 ≤ 300 行死锁红线与超感视觉规约 (Rule 9, 35)
 */

import { Fiber3D, FiberPoint3D, CentralControlDisc, DownloadTaskItem } from './types'

export const FIBER_COUNT_DESKTOP = 480
const SAMPLES_PER_FIBER = 48
const GROUND_TILT = 0.58 // 地面 3D 俯仰透视压缩系数
const FOV = 450

export function createPortalEmitter(x: number = 600, y: number = 400): CentralControlDisc {
  return {
    x,
    y,
    radius: 142,
    innerRadius: 42,
    rotation: 0,
    pulsePhase: 0,
    hoveredSector: 'none',
    activeFilter: 'all',
    tilt: GROUND_TILT,
    allCount: 0,
    downloadingCount: 0,
    pausedCount: 0,
    completedCount: 0,
    searchText: '',
    searchFocused: false,
    cursorTimer: 0,
    audioEnabled: typeof localStorage === 'undefined' || localStorage.getItem('xm_fiber_audio_enabled') !== 'false',
  }
}

function findScreenBoundaryIntersection(
  cx: number,
  cy: number,
  angle: number,
  width: number,
  height: number
): { x: number; y: number } {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const margin = 40
  let minT = Infinity

  if (cos > 1e-5) {
    const t = (width + margin - cx) / cos
    if (t > 0 && t < minT) minT = t
  }
  if (cos < -1e-5) {
    const t = (-margin - cx) / cos
    if (t > 0 && t < minT) minT = t
  }
  if (sin > 1e-5) {
    const t = (height + margin - cy) / sin
    if (t > 0 && t < minT) minT = t
  }
  if (sin < -1e-5) {
    const t = (-margin - cy) / sin
    if (t > 0 && t < minT) minT = t
  }

  if (!Number.isFinite(minT)) minT = Math.max(width, height) * 1.2
  return { x: cx + cos * minT, y: cy + sin * minT }
}

export function generateFiberMesh(
  portal: CentralControlDisc,
  width: number,
  height: number,
  count: number = FIBER_COUNT_DESKTOP
): Fiber3D[] {
  const fibers: Fiber3D[] = []
  const cx = portal.x
  const cy = portal.y

  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * (Math.PI / count * 0.4)
    const sinA = Math.sin(baseAngle)
    const cosA = Math.cos(baseAngle)

    // 从圆盘外缘贴合处出发
    const exitR = portal.radius - 2
    const startX = cx + cosA * exitR
    const startY = cy + sinA * exitR * GROUND_TILT

    const target = findScreenBoundaryIntersection(cx, cy, baseAngle, width, height)
    const dist = Math.hypot(target.x - cx, target.y - cy)

    const perpX = -sinA
    const perpY = cosA
    const serpentineWave = (Math.random() - 0.5) * (dist * 0.16)

    const ctrl1X = startX + cosA * (dist * 0.28) + perpX * serpentineWave * 0.5
    const ctrl1Y = startY + sinA * (dist * 0.28) * GROUND_TILT + perpY * serpentineWave * 0.5
    const ctrl2X = target.x - cosA * (dist * 0.35) - perpX * serpentineWave * 0.8
    const ctrl2Y = target.y - sinA * (dist * 0.35) * GROUND_TILT - perpY * serpentineWave * 0.8

    const points: FiberPoint3D[] = []
    let totalLen = 0
    let prevPx = startX
    let prevPy = startY

    for (let s = 0; s <= SAMPLES_PER_FIBER; s++) {
      const t = s / SAMPLES_PER_FIBER
      const it = 1 - t

      const bx = it * it * it * startX + 3 * it * it * t * ctrl1X + 3 * it * t * t * ctrl2X + t * t * t * target.x
      const by = it * it * it * startY + 3 * it * it * t * ctrl1Y + 3 * it * t * t * ctrl2Y + t * t * t * target.y

      const worldZ = (by - cy) / GROUND_TILT
      const px = bx
      const py = by

      if (s > 0) {
        totalLen += Math.hypot(px - prevPx, py - prevPy)
      }
      prevPx = px
      prevPy = py

      points.push({ x: bx, y: by, z: worldZ, px, py, t })
    }

    const depthFactor = Math.max(0, Math.min(1, (target.y - cy + height * 0.5) / height))
    const baseThick = 2.8 + depthFactor * 2.2

    fibers.push({
      id: `fiber-${i}`,
      index: i,
      points,
      totalLength: totalLen,
      baseAngle,
      depth: (target.y - cy),
      thickness: baseThick,
      status: 'dormant',
      progress: 0,
      glowHue: 215,
      activeGlow: 0.25 + depthFactor * 0.2,
      hoverGlow: 0,
      isHovered: false,
      photonOffset: Math.random() * 200,
      pulseSpeed: 0.9 + Math.random() * 1.6,
    })
  }

  return fibers.sort((a, b) => a.depth - b.depth)
}

export function updateSimulationFrame(
  fibers: Fiber3D[],
  portal: CentralControlDisc,
  mouseX: number,
  mouseY: number,
  mouseActive: boolean,
  tasks: DownloadTaskItem[],
  dt: number = 0.016
) {
  // 圆盘缓慢自转与光效推进
  portal.rotation += dt * 0.12
  portal.cursorTimer += dt
  portal.pulsePhase += dt * 2.5

  mapTasksToFibers(fibers, tasks)

  // 单根光纤悬停检测
  let closestFiberIndex = -1
  let minDistanceSq = 22 * 22

  if (mouseActive) {
    for (let i = 0; i < fibers.length; i++) {
      const f = fibers[i]
      const pts = f.points

      let minX = pts[0].px, maxX = pts[0].px, minY = pts[0].py, maxY = pts[0].py
      for (let j = 1; j < pts.length; j += 4) {
        if (pts[j].px < minX) minX = pts[j].px
        if (pts[j].px > maxX) maxX = pts[j].px
        if (pts[j].py < minY) minY = pts[j].py
        if (pts[j].py > maxY) maxY = pts[j].py
      }
      if (mouseX < minX - 25 || mouseX > maxX + 25 || mouseY < minY - 25 || mouseY > maxY + 25) {
        continue
      }

      for (let j = 0; j < pts.length - 1; j += 2) {
        const p1 = pts[j]
        const p2 = pts[Math.min(pts.length - 1, j + 2)]
        const dSq = distToSegmentSq(mouseX, mouseY, p1.px, p1.py, p2.px, p2.py)
        if (dSq < minDistanceSq) {
          minDistanceSq = dSq
          closestFiberIndex = i
        }
      }
    }
  }

  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    f.photonOffset += f.pulseSpeed * dt * 45
    if (f.photonOffset > 1000) f.photonOffset = 0

    const isTarget = i === closestFiberIndex
    f.isHovered = isTarget
    const targetHover = isTarget ? 1.0 : 0.0
    f.hoverGlow += (targetHover - f.hoverGlow) * 0.25

    if (f.status === 'downloading') {
      f.activeGlow += (1.0 - f.activeGlow) * 0.15
    } else if (f.status === 'completed') {
      f.activeGlow += (0.95 - f.activeGlow) * 0.1
    } else {
      f.activeGlow += (0.28 - f.activeGlow) * 0.05
    }
  }
}

export function distToSegmentSq(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const l2 = (x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)
  if (l2 === 0) return (px - x1) * (px - x1) + (py - y1) * (py - y1)
  let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2
  t = Math.max(0, Math.min(1, t))
  const dx = px - (x1 + t * (x2 - x1))
  const dy = py - (y1 + t * (y2 - y1))
  return dx * dx + dy * dy
}

function mapTasksToFibers(fibers: Fiber3D[], tasks: DownloadTaskItem[]) {
  const activeTaskIds = new Set<string>()
  const nFibers = fibers.length
  const nTasks = tasks.length
  if (nFibers === 0) return

  // 按 360° 极坐标发射角排序，使任务沿全域圆周均匀发散，彻底避免聚集在同一深度或切面
  const angleSorted = [...fibers].sort((a, b) => a.baseAngle - b.baseAngle)
  const step = nTasks > 0 ? nFibers / nTasks : 1

  for (let t = 0; t < nTasks; t++) {
    const task = tasks[t]
    activeTaskIds.add(task.id)

    // 沿 360° 圆周均匀间隔采样光纤
    const targetIdx = Math.floor(t * step) % nFibers
    const fiber = angleSorted[targetIdx]

    if (fiber) {
      fiber.taskId = task.id
      fiber.targetTask = task
      fiber.filename = task.filename
      fiber.savePath = task.save_path
      fiber.speedBps = task.speed
      fiber.totalBytes = task.total_bytes
      fiber.downloadedBytes = task.downloaded_bytes

      const progress = task.total_bytes > 0 ? task.downloaded_bytes / task.total_bytes : 0
      fiber.progress = Math.min(1.0, Math.max(0.0, progress))

      if (task.status === 'completed') {
        fiber.status = 'completed'
        fiber.glowHue = 158
        fiber.pulseSpeed = 0.55
      } else if (task.status === 'paused') {
        fiber.status = 'paused'
        fiber.glowHue = 38
        fiber.pulseSpeed = 0.12
      } else {
        fiber.status = 'downloading'
        fiber.glowHue = 215
        const speedMb = Math.max(0, (task.speed || 0) / (1024 * 1024))
        fiber.pulseSpeed = 1.0 + Math.sqrt(speedMb) * 0.42
      }
    }
  }

  for (let i = 0; i < fibers.length; i++) {
    const f = fibers[i]
    if (f.taskId && !activeTaskIds.has(f.taskId)) {
      f.status = 'dormant'
      f.taskId = undefined
      f.targetTask = undefined
      f.progress = 0
      f.glowHue = 215
    }
  }
}
