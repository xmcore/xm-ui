/**
 * 顺风耳：深色金属听筒，口沿与眼球环同一种细金属。
 * 声波只在有电平时长出两三道细弧；静音时只剩壳体。
 */
import * as THREE from 'three'
import { damp, disposeObject } from './common'

const HORN_TILT = -Math.PI / 3.1

export class EarPart {
  readonly root = new THREE.Group()
  readonly hit: THREE.Object3D[]
  private horn = new THREE.Group()
  private shellMat: THREE.MeshPhysicalMaterial
  private lipMat: THREE.MeshStandardMaterial
  private rings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = []
  private enabled = false
  private level = 0
  private highlight = 0

  constructor(brand: THREE.Color) {
    this.root.position.set(-4.15, 0.32, 0.2)
    this.root.scale.setScalar(1.05)

    this.shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x8e98a8,
      metalness: 0.88,
      roughness: 0.22,
      clearcoat: 0.72,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.25,
      side: THREE.DoubleSide,
    })
    this.lipMat = new THREE.MeshStandardMaterial({
      color: 0xd9a441,
      metalness: 1,
      roughness: 0.22,
      emissive: brand,
      emissiveIntensity: 0.06,
    })

    const profile: THREE.Vector2[] = []
    for (let i = 0; i <= 32; i++) {
      const t = i / 32
      profile.push(new THREE.Vector2(0.05 + 0.72 * Math.pow(t, 2.4), t * 1.35 - 0.62))
    }
    const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), this.shellMat)
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.038, 12, 96), this.lipMat)
    lip.rotation.x = Math.PI / 2
    lip.position.y = 0.73
    const throat = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 10, 48), this.lipMat)
    throat.rotation.x = Math.PI / 2
    throat.position.y = -0.58
    this.horn.add(body, lip, throat)
    this.hit = [body, lip]

    for (let i = 0; i < 3; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: brand,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
      const mesh = new THREE.Mesh(new THREE.RingGeometry(0.74, 0.755, 96), mat)
      mesh.rotation.x = Math.PI / 2
      this.rings.push({ mesh, mat, phase: i / 3 })
      this.horn.add(mesh)
    }

    this.horn.rotation.set(0.22, 0, HORN_TILT)
    this.root.add(this.horn)
  }

  setBrand(color: THREE.Color): void {
    this.lipMat.emissive = color
    this.rings.forEach((r) => (r.mat.color = color))
  }

  setEnabled(on: boolean): void {
    this.enabled = on
  }

  setLevel(level: number): void {
    this.level = Math.min(1, Math.max(0, level))
  }

  setHighlight(on: boolean): void {
    this.highlight = on ? 1 : 0
  }

  update(dt: number, time: number): void {
    this.horn.rotation.z = HORN_TILT + Math.sin(time * 0.35) * 0.025
    const amp = this.enabled ? this.level : 0
    this.lipMat.emissiveIntensity = damp(this.lipMat.emissiveIntensity, 0.05 + this.highlight * 0.1, 6, dt)
    this.rings.forEach((r) => {
      r.phase += dt * (0.22 + amp * 0.45)
      const t = r.phase % 1
      r.mesh.position.y = 0.76 + t * (0.7 + amp * 0.85)
      r.mesh.scale.setScalar(1 + t * (0.28 + amp * 0.45))
      r.mat.opacity = (1 - t) * amp * 0.55
    })
    const target = 1.05 + this.highlight * 0.06
    this.root.scale.setScalar(damp(this.root.scale.x, target, 6, dt))
  }

  get focusPosition(): THREE.Vector3 {
    return this.root.position.clone()
  }

  dispose(): void {
    disposeObject(this.root)
  }
}
