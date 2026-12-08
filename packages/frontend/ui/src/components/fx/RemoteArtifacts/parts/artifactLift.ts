/**
 * 长按抬起：与唱片 DETACH_LIFT_SCALE 同一系数，作用在法宝网格上。
 */
import type * as THREE from 'three'
import { DETACH_LIFT_SCALE } from '../../../NowPlaying/detachLift'
import { damp } from './common'
import type { RemoteArtifactKey } from '../types'

export class ArtifactLift {
  private key: RemoteArtifactKey | null = null
  private amt = 0
  private scale: Record<RemoteArtifactKey, number> = { eye: 1, ear: 1, mirror: 1 }
  private dy: Record<RemoteArtifactKey, number> = { eye: 0, ear: 0, mirror: 0 }

  set(key: RemoteArtifactKey | null): void {
    this.key = key
  }

  /** 部件 update 会按未抬起的缩放收敛，必须先撤掉上一帧的抬起 */
  undo(roots: [RemoteArtifactKey, THREE.Object3D][]): void {
    for (const [key, root] of roots) {
      root.scale.multiplyScalar(1 / this.scale[key])
      root.position.y -= this.dy[key]
      this.scale[key] = 1
      this.dy[key] = 0
    }
  }

  apply(roots: [RemoteArtifactKey, THREE.Object3D][], dt: number): void {
    this.amt = damp(this.amt, this.key ? 1 : 0, 12, dt)
    for (const [key, root] of roots) {
      const on = this.key === key ? this.amt : 0
      const scale = 1 + (DETACH_LIFT_SCALE - 1) * on
      const rise = 0.16 * on
      root.scale.multiplyScalar(scale)
      root.position.y += rise
      this.scale[key] = scale
      this.dy[key] = rise
    }
  }
}
