import * as THREE from 'three'
import { NERVE_QUALITY_COLOR, type GlobePowerMode, type NerveLinkSpec, type NerveQuality } from './types'
import { greatCirclePoints, parseBrandColor } from './geoMath'
import { nerveArcSegments, nerveParticleCount, nerveSpeedForQuality } from './qualityFromRtt'

/**
 * 网线弧：飞出 / 锁定 / 电流 / 拔回收（支持品质色与功耗粒子密度）
 */
export class NerveArcRuntime {
  readonly group = new THREE.Group()
  private line: THREE.Line | null = null
  private particles: THREE.Points | null = null
  private brand: THREE.Color
  private radius: number
  private powerMode: GlobePowerMode = 'full'
  private lastSpec: NerveLinkSpec | null = null
  private cachedPoints: THREE.Vector3[] = []

  constructor(radius: number, brandColor?: string, powerMode: GlobePowerMode = 'full') {
    this.radius = radius
    this.brand = parseBrandColor(brandColor)
    this.powerMode = powerMode
  }

  setBrandColor(color?: string) {
    this.brand = parseBrandColor(color)
  }

  setPowerMode(mode: GlobePowerMode) {
    if (this.powerMode === mode) return
    this.powerMode = mode
    this.hideParticles()
    this.cachedPoints = []
  }

  clear() {
    this.disposeMeshes()
    this.lastSpec = null
    this.cachedPoints = []
  }

  update(
    spec: NerveLinkSpec | null,
    fromPos: THREE.Vector3 | null,
    toPos: THREE.Vector3 | null,
    timeSec: number
  ) {
    if (!spec || !fromPos || !toPos) {
      this.clear()
      return
    }

    const needRebuild =
      !this.lastSpec ||
      this.lastSpec.fromId !== spec.fromId ||
      this.lastSpec.toId !== spec.toId ||
      this.cachedPoints.length === 0

    if (needRebuild) {
      this.cachedPoints = greatCirclePoints(
        fromPos,
        toPos,
        this.radius,
        nerveArcSegments(this.powerMode),
        0.22
      )
      this.rebuildLine(spec.quality || 'fair')
    } else if (this.lastSpec?.quality !== spec.quality && this.line) {
      const mat = this.line.material as THREE.LineBasicMaterial
      mat.color.set(NERVE_QUALITY_COLOR[spec.quality || 'fair'])
    }

    this.lastSpec = { ...spec }
    const progress = Math.min(1, Math.max(0, spec.progress ?? 1))
    const q = spec.quality || 'fair'

    if (spec.phase === 'shooting') {
      this.applyPartial(progress)
      this.hideParticles()
    } else if (spec.phase === 'retracting') {
      this.applyPartial(1 - progress)
      this.hideParticles()
    } else if (spec.phase === 'locked' || spec.phase === 'flowing') {
      this.applyPartial(1)
      this.ensureParticles(q)
      const speed =
        (spec.phase === 'flowing' ? 1 : 0.35) * nerveSpeedForQuality(q)
      this.animateParticles(timeSec, speed, q)
    } else {
      this.clear()
    }
  }

  private applyPartial(t: number) {
    if (!this.line || this.cachedPoints.length < 2) return
    const count = Math.max(2, Math.floor(this.cachedPoints.length * t))
    const slice = this.cachedPoints.slice(0, count)
    const geo = new THREE.BufferGeometry().setFromPoints(slice)
    this.line.geometry.dispose()
    this.line.geometry = geo
  }

  private rebuildLine(quality: NerveQuality) {
    this.disposeMeshes()
    const color = new THREE.Color(NERVE_QUALITY_COLOR[quality] || this.brand.getHexString())
    const mat = new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity: 0.92,
      linewidth: 2,
    })
    const geo = new THREE.BufferGeometry().setFromPoints(this.cachedPoints)
    this.line = new THREE.Line(geo, mat)
    this.group.add(this.line)
  }

  private ensureParticles(quality: NerveQuality) {
    const want = nerveParticleCount(this.powerMode)
    if (this.particles && (this.particles.geometry.getAttribute('position') as THREE.BufferAttribute).count === want) {
      return
    }
    this.hideParticles()
    const positions = new Float32Array(want * 3)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const mat = new THREE.PointsMaterial({
      color: new THREE.Color(NERVE_QUALITY_COLOR[quality]),
      size: this.powerMode === 'eco' ? 0.035 : 0.045,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    })
    this.particles = new THREE.Points(geo, mat)
    this.group.add(this.particles)
  }

  private animateParticles(timeSec: number, speed: number, quality: NerveQuality) {
    if (!this.particles || this.cachedPoints.length < 2) return
    const mat = this.particles.material as THREE.PointsMaterial
    mat.color.set(NERVE_QUALITY_COLOR[quality])
    const attr = this.particles.geometry.getAttribute('position') as THREE.BufferAttribute
    const n = attr.count
    const len = this.cachedPoints.length - 1
    for (let i = 0; i < n; i++) {
      const base = (i / n + timeSec * 0.35 * speed) % 1
      const idx = base * len
      const i0 = Math.floor(idx)
      const i1 = Math.min(len, i0 + 1)
      const f = idx - i0
      const p = this.cachedPoints[i0].clone().lerp(this.cachedPoints[i1], f)
      attr.setXYZ(i, p.x, p.y, p.z)
    }
    attr.needsUpdate = true
  }

  private hideParticles() {
    if (!this.particles) return
    this.group.remove(this.particles)
    this.particles.geometry.dispose()
    ;(this.particles.material as THREE.Material).dispose()
    this.particles = null
  }

  private disposeMeshes() {
    if (this.line) {
      this.group.remove(this.line)
      this.line.geometry.dispose()
      ;(this.line.material as THREE.Material).dispose()
      this.line = null
    }
    this.hideParticles()
  }

  dispose() {
    this.clear()
  }
}
