import * as THREE from 'three'
import type { AssistVisualMode, NerveLinkSpec } from '../RemoteStarMap/types'
import {
  buildStealthBridgeCurve,
  buildStealthLogoRingCurves,
  type StealthBridgeAnchor,
} from './stealthQuantumBridgeCurve'

export type { StealthBridgeAnchor }

const HALO = 4800
const CORE = 1600
const BRAND = 0x9333ea
const BRAND_SOFT = 0xc084fc
const BRAND_MIST = 0xe9d5ff
const BRIDGE_SHARE = 0.48

function flowFromMode(mode: AssistVisualMode, nerve: NerveLinkSpec | null): number {
  if (mode === 'connected') return 1
  if (nerve?.phase === 'shooting') return nerve.progress ?? 0.45
  if (mode === 'connecting') return 0.65
  if (mode === 'hosting') return 0.28
  return 0.12
}

type ParticleTrack = { kind: 'bridge' } | { kind: 'logo'; ring: number }

export class StealthQuantumBridgeEngine {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private startTimeMs = performance.now()
  private animId: number | null = null
  private destroyed = false
  private bridgeCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)])
  private logoCurves: THREE.CatmullRomCurve3[] = []
  private halo: THREE.Points
  private core: THREE.Points
  private haloPhases = new Float32Array(HALO)
  private corePhases = new Float32Array(CORE)
  private haloTracks: ParticleTrack[] = []
  private coreTracks: ParticleTrack[] = []
  private dustMat: THREE.PointsMaterial
  private mode: AssistVisualMode = 'idle'
  private nerve: NerveLinkSpec | null = null
  private from: StealthBridgeAnchor = { x: 0.18, y: 0.88 }
  private to: StealthBridgeAnchor = { x: 0.82, y: 0.88 }

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    this.camera = new THREE.PerspectiveCamera(50, 1, 0.1, 140)
    this.camera.position.set(0, 0, 10.5)
    this.scene.fog = new THREE.FogExp2(0x05050a, 0.022)

    const dustCount = 3200
    const dpos = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      dpos[i * 3] = (Math.random() - 0.5) * 24
      dpos[i * 3 + 1] = (Math.random() - 0.5) * 16
      dpos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 2
    }
    const dgeo = new THREE.BufferGeometry()
    dgeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3))
    this.dustMat = new THREE.PointsMaterial({
      color: BRAND_MIST,
      size: 0.02,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    })
    this.scene.add(new THREE.Points(dgeo, this.dustMat))

    for (let i = 0; i < HALO; i++) this.haloPhases[i] = Math.random()
    for (let i = 0; i < CORE; i++) this.corePhases[i] = Math.random()

    const { haloGeo, coreGeo } = this.makeParticleGeometries()
    this.halo = new THREE.Points(
      haloGeo,
      new THREE.PointsMaterial({
        color: BRAND,
        size: 0.084,
        transparent: true,
        opacity: 0.82,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
    )
    this.core = new THREE.Points(
      coreGeo,
      new THREE.PointsMaterial({
        color: BRAND_SOFT,
        size: 0.038,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
    )
    this.scene.add(this.halo)
    this.scene.add(this.core)

    this.rebuildCurves()
    this.haloTracks = this.makeTracks(HALO)
    this.coreTracks = this.makeTracks(CORE)
    this.resize()
    this.start()
  }

  private pickLogoRing(): number {
    const n = Math.max(1, this.logoCurves.length)
    return Math.floor(Math.random() * n)
  }

  private makeTracks(n: number): ParticleTrack[] {
    const tracks: ParticleTrack[] = []
    for (let i = 0; i < n; i++) {
      if (Math.random() < BRIDGE_SHARE) tracks.push({ kind: 'bridge' })
      else tracks.push({ kind: 'logo', ring: this.pickLogoRing() })
    }
    return tracks
  }

  private makeParticleGeometries() {
    const haloGeo = new THREE.BufferGeometry()
    haloGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HALO * 3), 3))
    const coreGeo = new THREE.BufferGeometry()
    coreGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(CORE * 3), 3))
    return { haloGeo, coreGeo }
  }

  setAnchors(from: StealthBridgeAnchor, to: StealthBridgeAnchor) {
    this.from = from
    this.to = to
    this.rebuildCurves()
  }

  setState(mode: AssistVisualMode, nerve: NerveLinkSpec | null) {
    this.mode = mode
    this.nerve = nerve
  }

  private rebuildCurves() {
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.bridgeCurve = buildStealthBridgeCurve(this.from, this.to, w, h, this.camera)
    this.logoCurves = buildStealthLogoRingCurves(w, h, this.camera)
  }

  private curveForTrack(track: ParticleTrack): THREE.CatmullRomCurve3 {
    if (track.kind === 'bridge') return this.bridgeCurve
    const ring = track.ring % Math.max(1, this.logoCurves.length)
    return this.logoCurves[ring] ?? this.bridgeCurve
  }

  private placeOnCurve(
    curve: THREE.CatmullRomCurve3,
    t: number,
    spread: number,
    wobble: number,
    time: number,
    out: THREE.Vector3
  ) {
    const clamped = Math.min(0.999, Math.max(0.001, t))
    const pt = curve.getPointAt(clamped)
    const depthK = THREE.MathUtils.clamp(THREE.MathUtils.mapLinear(pt.z, -0.6, 0.6, 0.35, 1), 0.2, 1)
    const tan = curve.getTangentAt(clamped).normalize()
    const bit = Math.abs(tan.z) < 0.92 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0)
    const n1 = new THREE.Vector3().crossVectors(tan, bit).normalize()
    const n2 = new THREE.Vector3().crossVectors(tan, n1).normalize()
    const j = spread * depthK * Math.sin(time * 4 + t * 28) * 0.62
    out
      .copy(pt)
      .addScaledVector(n1, j)
      .addScaledVector(n2, wobble * depthK * Math.cos(time * 3 + t * 18))
  }

  resize() {
    const w = this.canvas.clientWidth || 1
    const h = this.canvas.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.rebuildCurves()
  }

  private start() {
    if (this.animId != null) return
    const tick = () => {
      if (this.destroyed) return
      this.animId = requestAnimationFrame(tick)
      const t = (performance.now() - this.startTimeMs) / 1000
      const flow = flowFromMode(this.mode, this.nerve)
      const speed = 0.11 + flow * 0.2

      const haloAttr = this.halo.geometry.getAttribute('position') as THREE.BufferAttribute
      const coreAttr = this.core.geometry.getAttribute('position') as THREE.BufferAttribute
      const tmp = new THREE.Vector3()

      for (let i = 0; i < HALO; i++) {
        const track = this.haloTracks[i]
        const curve = this.curveForTrack(track)
        const onLogo = track.kind === 'logo'
        this.haloPhases[i] = (this.haloPhases[i] + speed * (onLogo ? 0.0022 : 0.0035)) % 1
        this.placeOnCurve(
          curve,
          this.haloPhases[i],
          onLogo ? 0.034 + flow * 0.022 : 0.1 + flow * 0.055,
          onLogo ? 0.014 : 0.055,
          t + i * 0.002,
          tmp
        )
        haloAttr.setXYZ(i, tmp.x, tmp.y, tmp.z)
      }
      haloAttr.needsUpdate = true

      for (let i = 0; i < CORE; i++) {
        const track = this.coreTracks[i]
        const curve = this.curveForTrack(track)
        const onLogo = track.kind === 'logo'
        this.corePhases[i] = (this.corePhases[i] + speed * (onLogo ? 0.0036 : 0.0052)) % 1
        this.placeOnCurve(
          curve,
          this.corePhases[i],
          onLogo ? 0.012 : 0.045,
          onLogo ? 0.006 : 0.02,
          t + i * 0.001,
          tmp
        )
        coreAttr.setXYZ(i, tmp.x, tmp.y, tmp.z)
      }
      coreAttr.needsUpdate = true

      const haloMat = this.halo.material as THREE.PointsMaterial
      const coreMat = this.core.material as THREE.PointsMaterial
      haloMat.opacity = 0.35 + flow * 0.55
      coreMat.opacity = 0.4 + flow * 0.58
      this.dustMat.opacity = 0.22 + flow * 0.32

      this.renderer.render(this.scene, this.camera)
    }
    tick()
  }

  dispose() {
    this.destroyed = true
    if (this.animId != null) cancelAnimationFrame(this.animId)
    this.renderer.dispose()
  }
}
