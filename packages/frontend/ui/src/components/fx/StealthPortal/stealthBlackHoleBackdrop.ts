/**
 * 眼球后方的黑洞圆盘：与底栏圆球同一套着色器，始终正对相机。
 * 吸积盘外缘约是眼球角直径的 1.35 倍，圆盘本身不超过眼球的 1.7 倍，不当全屏底图。
 */
import * as THREE from 'three'
import { createBlackHoleDiskMaterial } from './stealthBlackHoleShader'

const EYE_ANCHOR = new THREE.Vector3(0, 0.4, 0)
const scratchDir = new THREE.Vector3()

export class StealthBlackHoleBackdrop {
  readonly root = new THREE.Group()
  private mat: THREE.ShaderMaterial
  private disk: THREE.Mesh

  constructor(brandHex?: string) {
    this.mat = createBlackHoleDiskMaterial(brandHex || '#9333EA')
    this.disk = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.mat)
    this.disk.renderOrder = -2
    this.root.add(this.disk)
  }

  setBrand(hex: string): void {
    const c = new THREE.Color(hex)
    this.mat.uniforms.uBrand.value.set(c.r, c.g, c.b)
  }

  update(time: number, camera: THREE.PerspectiveCamera): void {
    this.mat.uniforms.uTime.value = time
    scratchDir.copy(EYE_ANCHOR).sub(camera.position)
    if (scratchDir.lengthSq() < 1e-4) return
    scratchDir.normalize()
    this.root.position.copy(EYE_ANCHOR).addScaledVector(scratchDir, 8)
    this.root.quaternion.copy(camera.quaternion)
    const dist = Math.max(0.5, camera.position.distanceTo(this.root.position))
    const eyeDist = Math.max(0.5, camera.position.distanceTo(EYE_ANCHOR))
    const globeR = 1.25
    const swirlOuterUv = 0.4
    const size = (globeR * 1.35 * dist) / (eyeDist * swirlOuterUv)
    this.disk.scale.set(size, size, 1)
  }

  dispose(): void {
    this.disk.geometry.dispose()
    this.mat.dispose()
  }
}
