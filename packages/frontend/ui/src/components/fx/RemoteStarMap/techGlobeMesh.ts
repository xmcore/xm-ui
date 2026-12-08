/**
 * 科技矢量地球 — 零卫星贴图、无土星环
 * 半透明球核 + 经纬网 + 陆缘描边 + 陆地点阵 + 子午线扫描
 */
import * as THREE from 'three'
import { latLngToVector3 } from './geoMath'

const LAND_OUTLINES: Array<Array<[number, number]>> = [
  [
    [70, 25], [68, 60], [66, 100], [62, 140], [55, 160], [45, 142], [35, 130],
    [22, 110], [15, 100], [8, 78], [22, 70], [28, 50], [36, 36], [42, 28],
    [48, 10], [58, 5], [66, 12], [70, 25],
  ],
  [
    [36, 10], [32, 32], [22, 38], [12, 48], [0, 42], [-15, 40], [-30, 28],
    [-34, 20], [-22, 14], [-5, 10], [5, 0], [15, -10], [28, -8], [36, 10],
  ],
  [
    [70, -90], [68, -140], [60, -150], [50, -128], [35, -120], [25, -110],
    [18, -100], [28, -85], [45, -65], [55, -60], [65, -70], [70, -90],
  ],
  [
    [12, -72], [5, -55], [-5, -40], [-20, -42], [-35, -58], [-52, -70],
    [-40, -75], [-20, -72], [0, -80], [12, -72],
  ],
  [
    [-12, 130], [-15, 145], [-28, 152], [-38, 145], [-35, 118], [-22, 114],
    [-16, 122], [-12, 130],
  ],
  [[82, -40], [75, -20], [65, -40], [70, -55], [80, -60], [82, -40]],
  [[-70, -160], [-72, -80], [-70, 0], [-72, 80], [-70, 160], [-75, 180], [-70, -160]],
]

export interface TechGlobeBuild {
  group: THREE.Group
  tick: (sec: number) => void
  dispose: () => void
}

function polylineToGeometry(path: Array<[number, number]>, radius: number) {
  return new THREE.BufferGeometry().setFromPoints(
    path.map(([lat, lng]) => latLngToVector3(lat, lng, radius))
  )
}

/** 沿陆缘采样点阵，形成「数字大陆」质感 */
function buildLandDots(radius: number, brand: THREE.Color, eco: boolean) {
  const pts: THREE.Vector3[] = []
  const list = eco ? LAND_OUTLINES.slice(0, 5) : LAND_OUTLINES
  for (const path of list) {
    for (let i = 0; i < path.length - 1; i++) {
      const [la, lna] = path[i]
      const [lb, lnb] = path[i + 1]
      const steps = eco ? 2 : 4
      for (let s = 0; s < steps; s++) {
        const t = s / steps
        const lat = la + (lb - la) * t
        const lng = lna + (lnb - lna) * t
        pts.push(latLngToVector3(lat, lng, radius * 1.018))
        if (!eco) {
          pts.push(latLngToVector3(lat + 1.2, lng + 0.8, radius * 1.015))
        }
      }
    }
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts)
  const mat = new THREE.PointsMaterial({
    color: brand,
    size: 0.028,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
    sizeAttenuation: true,
  })
  return { points: new THREE.Points(geo, mat), geo, mat }
}

function buildLatLngGrid(radius: number, eco: boolean) {
  const positions: number[] = []
  const latStep = eco ? 30 : 18
  const lngStep = eco ? 30 : 18
  const segs = eco ? 48 : 72
  for (let lat = -60; lat <= 60; lat += latStep) {
    for (let i = 0; i < segs; i++) {
      const a = latLngToVector3(lat, (i / segs) * 360 - 180, radius)
      const b = latLngToVector3(lat, ((i + 1) / segs) * 360 - 180, radius)
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  }
  for (let lng = -180; lng < 180; lng += lngStep) {
    for (let i = 0; i < segs / 2; i++) {
      const lat0 = -80 + (i / (segs / 2)) * 160
      const lat1 = -80 + ((i + 1) / (segs / 2)) * 160
      const a = latLngToVector3(lat0, lng, radius)
      const b = latLngToVector3(lat1, lng, radius)
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  const mat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.22 })
  return new THREE.LineSegments(geo, mat)
}

function buildMeridianSweep(radius: number, brand: THREE.Color) {
  const pts: THREE.Vector3[] = []
  for (let i = 0; i <= 64; i++) {
    const lat = -85 + (i / 64) * 170
    pts.push(latLngToVector3(lat, 0, radius * 1.025))
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts)
  const mat = new THREE.LineBasicMaterial({
    color: brand,
    transparent: true,
    opacity: 0.65,
    linewidth: 1,
  })
  const line = new THREE.Line(geo, mat)
  return { line, mat }
}

export function buildTechGlobe(
  radius: number,
  brand: THREE.Color,
  opts: { eco?: boolean } = {}
): TechGlobeBuild {
  const eco = !!opts.eco
  const group = new THREE.Group()
  const disposables: Array<{ dispose: () => void }> = []

  const coreGeo = new THREE.SphereGeometry(radius, eco ? 40 : 64, eco ? 28 : 48)
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.34,
    roughness: 0.5,
    metalness: 0.1,
    depthWrite: false,
  })
  group.add(new THREE.Mesh(coreGeo, coreMat))
  disposables.push(coreGeo, coreMat)

  const wireGeo = new THREE.SphereGeometry(radius * 0.992, eco ? 20 : 32, eco ? 14 : 20)
  const wireMat = new THREE.MeshBasicMaterial({
    color: brand,
    wireframe: true,
    transparent: true,
    opacity: 0.07,
  })
  group.add(new THREE.Mesh(wireGeo, wireMat))
  disposables.push(wireGeo, wireMat)

  const grid = buildLatLngGrid(radius * 1.002, eco)
  group.add(grid)
  disposables.push(grid.geometry, grid.material as THREE.Material)

  const eqPts: THREE.Vector3[] = []
  for (let i = 0; i <= 96; i++) eqPts.push(latLngToVector3(0, (i / 96) * 360 - 180, radius * 1.008))
  const eq = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(eqPts),
    new THREE.LineBasicMaterial({ color: brand, transparent: true, opacity: 0.5 })
  )
  group.add(eq)
  disposables.push(eq.geometry, eq.material as THREE.Material)

  const landMat = new THREE.LineBasicMaterial({
    color: brand.clone().lerp(new THREE.Color('#0f172a'), 0.3),
    transparent: true,
    opacity: 0.85,
  })
  const outlines = eco ? LAND_OUTLINES.slice(0, 5) : LAND_OUTLINES
  for (const path of outlines) {
    group.add(new THREE.Line(polylineToGeometry(path, radius * 1.014), landMat))
  }
  disposables.push(landMat)
  group.traverse((obj) => {
    const line = obj as THREE.Line
    if (line.isLine && line.geometry && line.material === landMat) disposables.push(line.geometry)
  })

  const dots = buildLandDots(radius, brand, eco)
  group.add(dots.points)
  disposables.push(dots.geo, dots.mat)

  const atmoGeo = new THREE.SphereGeometry(radius * 1.055, 48, 32)
  const atmoMat = new THREE.MeshBasicMaterial({
    color: brand,
    transparent: true,
    opacity: 0.16,
    side: THREE.BackSide,
    depthWrite: false,
  })
  group.add(new THREE.Mesh(atmoGeo, atmoMat))
  disposables.push(atmoGeo, atmoMat)

  // 子午线扫描（绕 Y 轴转，不是土星环）
  const sweepA = buildMeridianSweep(radius, brand)
  const sweepB = buildMeridianSweep(radius, brand)
  sweepB.line.rotation.y = Math.PI * 0.5
  group.add(sweepA.line, sweepB.line)
  disposables.push(sweepA.line.geometry, sweepA.mat, sweepB.line.geometry, sweepB.mat)

  const haloGeo = new THREE.SphereGeometry(radius * 1.12, 32, 24)
  const haloMat = new THREE.MeshBasicMaterial({
    color: brand,
    transparent: true,
    opacity: 0.05,
    side: THREE.BackSide,
    depthWrite: false,
  })
  group.add(new THREE.Mesh(haloGeo, haloMat))
  disposables.push(haloGeo, haloMat)

  return {
    group,
    tick: (sec: number) => {
      sweepA.line.rotation.y = sec * 0.55
      sweepB.line.rotation.y = sec * 0.55 + Math.PI * 0.5
      sweepA.mat.opacity = 0.35 + Math.sin(sec * 2.2) * 0.25
      sweepB.mat.opacity = 0.25 + Math.cos(sec * 2.2) * 0.2
      atmoMat.opacity = 0.12 + Math.sin(sec * 1.1) * 0.05
      haloMat.opacity = 0.04 + Math.sin(sec * 0.9) * 0.025
      dots.mat.opacity = 0.55 + Math.sin(sec * 1.4) * 0.15
      coreMat.opacity = 0.3 + Math.sin(sec * 0.7) * 0.05
    },
    dispose: () => {
      for (const d of disposables) d.dispose?.()
    },
  }
}

/** 容器自适应完整入框；zoom>1 放大，<1 缩小 */
export function fitGlobeInView(
  camera: THREE.PerspectiveCamera,
  radius: number,
  width: number,
  height: number,
  extentFactor = 1.42,
  zoom = 1
) {
  if (width <= 0 || height <= 0) return
  camera.aspect = width / height
  const fitR = radius * extentFactor
  const vFov = (camera.fov * Math.PI) / 180
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
  const distV = fitR / Math.sin(vFov / 2)
  const distH = fitR / Math.sin(hFov / 2)
  const base = Math.max(distV, distH) * 1.05
  const dist = base / Math.min(Math.max(zoom, 0.55), 2.2)
  camera.position.set(0, fitR * 0.02, dist)
  camera.near = Math.max(0.05, dist - fitR * 4)
  camera.far = dist + fitR * 6
  camera.updateProjectionMatrix()
}
