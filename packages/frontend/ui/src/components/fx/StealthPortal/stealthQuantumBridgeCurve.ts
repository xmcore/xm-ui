import * as THREE from 'three'
import { sampleStealthLogoRings } from './stealthLogoGlyphs'

export type StealthBridgeAnchor = { x: number; y: number }

export function screenToWorld(
  x: number,
  y: number,
  w: number,
  h: number,
  camera: THREE.PerspectiveCamera
): THREE.Vector3 {
  const ndcX = (x / w) * 2 - 1
  const ndcY = -(y / h) * 2 + 1
  const probe = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera)
  const dir = probe.clone().sub(camera.position).normalize()
  const dist = -camera.position.z / dir.z
  return camera.position.clone().add(dir.multiplyScalar(dist))
}

export function stealthLogoWorldScale(w: number, h: number): number {
  return Math.min(w, h) * 0.00172
}

function hubCenter(w: number, h: number, camera: THREE.PerspectiveCamera): THREE.Vector3 {
  return screenToWorld(w * 0.5, h * 0.33, w, h, camera)
}

function toWorld(hub: THREE.Vector3, gScale: number, p: { x: number; y: number }, z = 0): THREE.Vector3 {
  return new THREE.Vector3(hub.x + p.x * gScale, hub.y + p.y * gScale, hub.z + z)
}

/** 底栏双井经穹顶汇流（不经中部横向穿心） */
export function buildStealthBridgeCurve(
  from: StealthBridgeAnchor,
  to: StealthBridgeAnchor,
  w: number,
  h: number,
  camera: THREE.PerspectiveCamera
): THREE.CatmullRomCurve3 {
  const a = screenToWorld(from.x * w, from.y * h, w, h, camera)
  const b = screenToWorld(to.x * w, to.y * h, w, h, camera)
  const crest = screenToWorld(w * 0.5, h * 0.11, w, h, camera)
  const span = Math.min(w, h)

  return new THREE.CatmullRomCurve3(
    [
      a.clone(),
      a.clone().lerp(crest, 0.4).add(new THREE.Vector3(-span * 0.00018, 0.48, 0.1)),
      crest.clone(),
      b.clone().lerp(crest, 0.4).add(new THREE.Vector3(span * 0.00018, 0.48, 0.1)),
      b.clone(),
    ],
    false,
    'centripetal',
    0.44
  )
}

export function buildStealthLogoRingCurves(
  w: number,
  h: number,
  camera: THREE.PerspectiveCamera
): THREE.CatmullRomCurve3[] {
  const hub = hubCenter(w, h, camera)
  const gScale = stealthLogoWorldScale(w, h)
  const rings = sampleStealthLogoRings()

  return rings.map((ring, ri) => {
    const closed = ri >= 0 && ring.length > 3
    const pts = ring.map((p, i) => {
      const ripple = Math.sin(i * 0.11 + ri) * 0.05
      return toWorld(hub, gScale, p, ripple - 0.06)
    })
    return new THREE.CatmullRomCurve3(pts, closed, 'centripetal', 0.52)
  })
}

export function buildStealthLoopCurve(
  from: StealthBridgeAnchor,
  to: StealthBridgeAnchor,
  w: number,
  h: number,
  camera: THREE.PerspectiveCamera
): THREE.CatmullRomCurve3 {
  return buildStealthBridgeCurve(from, to, w, h, camera)
}
