import * as THREE from 'three'
import type { EyePart } from './eyePart'
import type { EyeLaserFx } from './eyeLaserFx'
import type { StagePostFx } from './postFx'
import type { RemoteArtifactStageState } from '../types'

const aimPlane = new THREE.Plane()
const aimNormal = new THREE.Vector3()
let lastShotAt = 0

/** 落点在眼球中心、正对相机的平面上，屏幕位置与点击重合。主舞台和桌面悬浮共用。 */
export function pointerOnEyePlane(
  raycaster: THREE.Raycaster,
  pointer: THREE.Vector2,
  camera: THREE.PerspectiveCamera,
  eyePoint: THREE.Vector3,
  out: THREE.Vector3,
): void {
  raycaster.setFromCamera(pointer, camera)
  camera.getWorldDirection(aimNormal)
  aimPlane.setFromNormalAndCoplanarPoint(aimNormal, eyePoint)
  if (!raycaster.ray.intersectPlane(aimPlane, out)) raycaster.ray.at(8, out)
}

export function fireArtifactEyeLaser(opts: {
  state: RemoteArtifactStageState
  eye: EyePart
  laser: EyeLaserFx
  raycaster: THREE.Raycaster
  pointer: THREE.Vector2
  camera: THREE.PerspectiveCamera
  fx: StagePostFx | null
  origin: THREE.Vector3
  target: THREE.Vector3
  onShake: (amp: number) => void
}): void {
  if (opts.state.paused) return
  const now = performance.now()
  if (now - lastShotAt < 48) return
  lastShotAt = now
  opts.eye.getLaserOrigin(opts.origin)
  pointerOnEyePlane(opts.raycaster, opts.pointer, opts.camera, opts.eye.root.position, opts.target)
  opts.laser.shoot(opts.origin, opts.target)
  opts.onShake(0.1)
  opts.fx?.setEnergy(Math.min(1.2, (opts.state.mode === 'connected' ? 0.9 : 0.5) + 0.35))
}