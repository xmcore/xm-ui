import * as THREE from 'three'
import { projectAnchors } from './postFx'
import type { EarPart } from './earPart'
import type { EyePart } from './eyePart'
import type { MirrorPart } from './mirrorPart'
import type { RemoteArtifactAnchor, RemoteArtifactKey } from '../types'

export function artifactFocusPosition(
  key: RemoteArtifactKey,
  eye: EyePart,
  ear: EarPart,
  mirror: MirrorPart,
): THREE.Vector3 {
  if (key === 'eye') return eye.root.position
  if (key === 'ear') return ear.focusPosition
  return mirror.focusPosition
}

export type StageCameraRig = {
  camera: THREE.PerspectiveCamera
  camTarget: THREE.Vector3
  camPos: THREE.Vector3
  shakeAmp: number
  shakeVec: THREE.Vector3
  focused: RemoteArtifactKey | null
  yaw: number
  yawTarget: number
  pointerNorm: { x: number; y: number }
  fit: number
  /** 桌面悬浮单件：拉开并正对，避免顶缘辉光被窗口裁掉 */
  solo?: boolean
}

export function stepStageCamera(rig: StageCameraRig, dt: number, focusAt: (k: RemoteArtifactKey) => THREE.Vector3): void {
  const desiredTarget = rig.focused ? focusAt(rig.focused).clone() : new THREE.Vector3(0, -0.75, 0)
  const soloPull = 1.15 / Math.min(rig.fit, 1.15)
  const dist = rig.solo
    ? (rig.focused === 'eye' ? 14.2 : 8.2) * soloPull
    : rig.focused
      ? (rig.focused === 'eye' ? 4.6 : 3.4) * Math.min(rig.fit, 1.6)
      : 9 * rig.fit
  if (rig.solo) {
    rig.yaw = 0
    rig.yawTarget = 0
    rig.shakeAmp = 0
  } else {
    rig.yaw += (rig.yawTarget - rig.yaw) * (1 - Math.exp(-5 * dt))
  }
  const parX = rig.solo ? 0 : rig.pointerNorm.x * 0.6 + Math.sin(rig.yaw) * 3
  const parY = rig.solo ? 0 : 0.6 + rig.pointerNorm.y * 0.4
  const desiredPos = desiredTarget.clone().add(new THREE.Vector3(parX, parY, rig.solo ? dist : dist * Math.cos(rig.yaw)))
  rig.camPos.lerp(desiredPos, 1 - Math.exp(-4 * dt))
  rig.camTarget.lerp(desiredTarget, 1 - Math.exp(-5 * dt))
  if (rig.shakeAmp > 0.002) {
    rig.shakeAmp *= 0.86
    rig.shakeVec.set(
      (Math.random() - 0.5) * rig.shakeAmp,
      (Math.random() - 0.5) * rig.shakeAmp,
      0,
    )
    rig.camera.position.copy(rig.camPos).add(rig.shakeVec)
  } else {
    rig.camera.position.copy(rig.camPos)
  }
  rig.camera.lookAt(rig.camTarget)
}

export function emitArtifactAnchors(
  camera: THREE.PerspectiveCamera,
  focusAt: (k: RemoteArtifactKey) => THREE.Vector3,
  last: RemoteArtifactAnchor[] | null,
  onAnchors?: (anchors: RemoteArtifactAnchor[]) => void,
): RemoteArtifactAnchor[] | null {
  if (!onAnchors) return last
  const next = projectAnchors(camera, focusAt, last)
  if (!next) return last
  onAnchors(next)
  return next
}