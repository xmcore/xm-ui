/**
 * 千里眼激光：粗束粒子 + 落点爆炸 + 上升烟雾（additive）。
 */
import * as THREE from 'three'
import { disposeObject, makeGlowSprite } from './common'

const LASER_EVENT = 'xm-artifact-laser'

export function dispatchArtifactLaser(clientX: number, clientY: number): void {
  window.dispatchEvent(new CustomEvent(LASER_EVENT, { detail: { clientX, clientY } }))
}

export const ARTIFACT_LASER_EVENT = LASER_EVENT

type Beam = {
  from: THREE.Vector3
  to: THREE.Vector3
  age: number
  duration: number
  core: THREE.Points
  halo: THREE.Points
}

type Impact = {
  pos: THREE.Vector3
  age: number
  duration: number
  burst: THREE.Points
  smoke: THREE.Points
  flash: THREE.Sprite
}

export class EyeLaserFx {
  readonly root = new THREE.Group()
  private beams: Beam[] = []
  private impacts: Impact[] = []
  private brand: THREE.Color
  private readonly maxBeams = 6
  private readonly tmp = new THREE.Vector3()
  onImpact?: () => void

  constructor(brand: THREE.Color) {
    this.brand = brand.clone()
  }

  shoot(from: THREE.Vector3, to: THREE.Vector3): void {
    this.trimBeams()
    const core = this.makeBeamPoints(96, 0.22, 0xffffff, 1)
    const halo = this.makeBeamPoints(72, 0.28, this.brand, 0.85)
    this.root.add(core, halo)
    this.beams.push({ from: from.clone(), to: to.clone(), age: 0, duration: 0.38, core, halo })
    this.spawnImpact(to)
    this.onImpact?.()
  }

  private makeBeamPoints(count: number, size: number, color: THREE.Color | number, opacity: number): THREE.Points {
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    const mat = new THREE.PointsMaterial({
      color: color instanceof THREE.Color ? color.clone() : new THREE.Color(color),
      size,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    })
    return new THREE.Points(geo, mat)
  }

  private spawnImpact(pos: THREE.Vector3): void {
    const p = pos.clone()
    const burstN = 64
    const smokeN = 40
    const burst = this.makeBeamPoints(burstN, 0.2, this.brand, 1)
    const smoke = this.makeBeamPoints(smokeN, 0.26, 0x888899, 0.55)
    ;(smoke.material as THREE.PointsMaterial).blending = THREE.NormalBlending
    const flash = makeGlowSprite(this.brand, 1.8, 1)
    flash.position.copy(p)
    this.root.add(burst, smoke, flash)
    const burstArr = burst.geometry.getAttribute('position') as THREE.BufferAttribute
    const smokeArr = smoke.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i < burstN; i++) {
      burstArr.setXYZ(i, p.x, p.y, p.z)
    }
    for (let i = 0; i < smokeN; i++) {
      smokeArr.setXYZ(i, p.x, p.y, p.z)
    }
    burstArr.needsUpdate = true
    smokeArr.needsUpdate = true
    this.impacts.push({ pos: p, age: 0, duration: 0.9, burst, smoke, flash })
  }

  private trimBeams(): void {
    while (this.beams.length >= this.maxBeams) {
      const old = this.beams.shift()!
      this.root.remove(old.core, old.halo)
      old.core.geometry.dispose()
      ;(old.core.material as THREE.Material).dispose()
      old.halo.geometry.dispose()
      ;(old.halo.material as THREE.Material).dispose()
    }
  }

  setBrand(color: THREE.Color): void {
    this.brand.copy(color)
    for (const b of this.beams) {
      ;(b.halo.material as THREE.PointsMaterial).color.copy(color)
    }
    for (const im of this.impacts) {
      ;(im.burst.material as THREE.PointsMaterial).color.copy(color)
      ;(im.flash.material as THREE.SpriteMaterial).color.copy(color)
    }
  }

  private updateBeam(b: Beam, dt: number): boolean {
    b.age += dt
    if (b.age >= b.duration) {
      this.root.remove(b.core, b.halo)
      b.core.geometry.dispose()
      ;(b.core.material as THREE.Material).dispose()
      b.halo.geometry.dispose()
      ;(b.halo.material as THREE.Material).dispose()
      return false
    }
    const t = b.age / b.duration
    const head = Math.min(1, t * 1.35)
    const tail = Math.max(0, head - 0.42)
    const shake = 0.09 * (1 - t)
    for (const pts of [b.core, b.halo]) {
      const arr = pts.geometry.getAttribute('position') as THREE.BufferAttribute
      const n = arr.count
      const mat = pts.material as THREE.PointsMaterial
      for (let i = 0; i < n; i++) {
        const u = n <= 1 ? 0 : i / (n - 1)
        const along = tail + (head - tail) * u
        this.tmp.lerpVectors(b.from, b.to, along)
        const w =
          shake * Math.sin(i * 3.7 + b.age * 62) +
          shake * 0.6 * Math.cos(i * 2.1 + b.age * 48)
        arr.setXYZ(i, this.tmp.x + w, this.tmp.y + w * 0.7, this.tmp.z + w * 0.4)
      }
      arr.needsUpdate = true
      mat.opacity = mat === b.core.material ? 1 * (1 - t * 0.7) : 0.85 * (1 - t * 0.75)
    }
    return true
  }

  private updateImpact(im: Impact, dt: number): boolean {
    im.age += dt
    if (im.age >= im.duration) {
      this.root.remove(im.burst, im.smoke, im.flash)
      im.burst.geometry.dispose()
      ;(im.burst.material as THREE.Material).dispose()
      im.smoke.geometry.dispose()
      ;(im.smoke.material as THREE.Material).dispose()
      im.flash.material.dispose()
      return false
    }
    const t = im.age / im.duration
  const flashMat = im.flash.material as THREE.SpriteMaterial
    flashMat.opacity = Math.max(0, 1 - t * 1.8)
    im.flash.scale.setScalar(1.8 + t * 2.4)

    const burstArr = im.burst.geometry.getAttribute('position') as THREE.BufferAttribute
    const smokeArr = im.smoke.geometry.getAttribute('position') as THREE.BufferAttribute
    const bn = burstArr.count
    const sn = smokeArr.count
    const spread = t * 1.2
    for (let i = 0; i < bn; i++) {
      const a = (i / bn) * Math.PI * 2
      const r = spread * (0.4 + (i % 7) * 0.08)
      burstArr.setXYZ(i, im.pos.x + Math.cos(a) * r, im.pos.y + Math.sin(a) * r * 0.85, im.pos.z + Math.sin(a * 1.3) * r * 0.35)
    }
    for (let i = 0; i < sn; i++) {
      const a = (i / sn) * Math.PI * 2
      const r = spread * 0.35 + (i % 5) * 0.04
      const rise = t * 0.9 + i * 0.02
      smokeArr.setXYZ(
        i,
        im.pos.x + Math.cos(a) * r,
        im.pos.y + rise + Math.sin(i + im.age * 6) * 0.05,
        im.pos.z + Math.sin(a) * r * 0.4,
      )
    }
    burstArr.needsUpdate = true
    smokeArr.needsUpdate = true
    ;(im.burst.material as THREE.PointsMaterial).opacity = 1 - t * 0.92
    ;(im.smoke.material as THREE.PointsMaterial).opacity = 0.55 * (1 - t * 0.85)
    return true
  }

  update(dt: number): void {
    this.beams = this.beams.filter((b) => this.updateBeam(b, dt))
    this.impacts = this.impacts.filter((im) => this.updateImpact(im, dt))
  }

  dispose(): void {
    for (const b of this.beams) {
      b.core.geometry.dispose()
      ;(b.core.material as THREE.Material).dispose()
      b.halo.geometry.dispose()
      ;(b.halo.material as THREE.Material).dispose()
    }
    for (const im of this.impacts) {
      im.burst.geometry.dispose()
      ;(im.burst.material as THREE.Material).dispose()
      im.smoke.geometry.dispose()
      ;(im.smoke.material as THREE.Material).dispose()
      im.flash.material.dispose()
    }
    this.beams = []
    this.impacts = []
    disposeObject(this.root)
  }
}