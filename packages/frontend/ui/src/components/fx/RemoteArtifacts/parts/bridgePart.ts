/**
 * 三件仪器之间的细连线。默认几乎看不见，接通后只略微亮起。
 */
import * as THREE from 'three'
import { disposeObject } from './common'
import type { AssistVisualMode } from '../../RemoteStarMap/types'

export class BridgePart {
  readonly root = new THREE.Group()
  private curve: THREE.CatmullRomCurve3
  private points: THREE.Points
  private mat: THREE.PointsMaterial
  private count = 72
  private offsets: Float32Array
  private flow = 0.15

  constructor(brand: THREE.Color, ear: THREE.Vector3, eye: THREE.Vector3, mirror: THREE.Vector3) {
    this.curve = new THREE.CatmullRomCurve3([
      ear.clone(),
      ear.clone().lerp(eye, 0.5).add(new THREE.Vector3(0, 0.22, 0.15)),
      eye.clone(),
      eye.clone().lerp(mirror, 0.5).add(new THREE.Vector3(0, 0.22, 0.15)),
      mirror.clone(),
    ])
    const pos = new Float32Array(this.count * 3)
    this.offsets = new Float32Array(this.count)
    for (let i = 0; i < this.count; i++) this.offsets[i] = Math.random()
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.mat = new THREE.PointsMaterial({
      color: brand,
      size: 0.028,
      transparent: true,
      opacity: 0.08,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    this.points = new THREE.Points(geo, this.mat)
    this.root.add(this.points)
  }

  setBrand(color: THREE.Color): void {
    this.mat.color = color
  }

  setMode(mode: AssistVisualMode): void {
    this.flow = mode === 'connected' ? 0.22 : mode === 'connecting' ? 0.14 : 0.06
    this.mat.opacity = mode === 'connected' ? 0.18 : mode === 'idle' ? 0.05 : 0.1
  }

  update(dt: number): void {
    const arr = this.points.geometry.getAttribute('position') as THREE.BufferAttribute
    const tmp = new THREE.Vector3()
    for (let i = 0; i < this.count; i++) {
      this.offsets[i] = (this.offsets[i] + dt * this.flow) % 1
      this.curve.getPointAt(this.offsets[i], tmp)
      arr.setXYZ(i, tmp.x, tmp.y, tmp.z)
    }
    arr.needsUpdate = true
  }

  dispose(): void {
    disposeObject(this.root)
  }
}
