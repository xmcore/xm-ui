import * as THREE from 'three'
import type { RemoteHistoryOrbitItem } from '../RemoteStarMap/RemoteStarMapHistoryRibbon'

const BRAND = 0x9333ea
const BRAND_SOFT = 0xc084fc
const MAX_CLUSTERS = 10
const PER_CLUSTER = 56

type Cluster = {
  id: string
  slotU: number
  anchor: THREE.Vector3
  points: THREE.Points
  phases: Float32Array
}

export class StealthHistoryOrbitEngine {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private timer = new THREE.Timer()
  private animId: number | null = null
  private destroyed = false
  private clusters: Cluster[] = []
  constructor(private canvas: HTMLCanvasElement, _onPick?: (publicId: string) => void) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 80)
    this.camera.position.set(0, 0.2, 9.5)
    this.resize()
    this.start()
  }

  setItems(items: RemoteHistoryOrbitItem[]) {
    for (const c of this.clusters) {
      this.scene.remove(c.points)
      c.points.geometry.dispose()
      ;(c.points.material as THREE.Material).dispose()
    }
    this.clusters = []
    const slice = items.slice(0, MAX_CLUSTERS)
    const n = slice.length
    if (!n) return
    const cols = n <= 5 ? n : 5
    const rows = Math.ceil(n / cols)
    const spanX = Math.min(6.8, 2.8 + cols * 0.95)
    const spanY = Math.max(0.28, (rows - 1) * 0.38)
    slice.forEach((item, i) => {
      const col = i % cols
      const row = Math.floor(i / cols)
      const slotU = (col + 0.5) / cols
      const slotV = (row + 0.5) / rows
      const anchor = new THREE.Vector3(
        (slotU - 0.5) * spanX,
        0.08 - (slotV - 0.5) * spanY,
        -0.35,
      )
      const pos = new Float32Array(PER_CLUSTER * 3)
      const phases = new Float32Array(PER_CLUSTER)
      for (let p = 0; p < PER_CLUSTER; p++) {
        phases[p] = Math.random() * Math.PI * 2
        pos[p * 3] = anchor.x
        pos[p * 3 + 1] = anchor.y
        pos[p * 3 + 2] = anchor.z
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
      const mat = new THREE.PointsMaterial({
        color: i % 2 === 0 ? BRAND : BRAND_SOFT,
        size: 0.095,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      })
      const points = new THREE.Points(geo, mat)
      this.scene.add(points)
      this.clusters.push({ id: item.publicId, slotU: slotU, anchor, points, phases })
    })
  }

  resize() {
    const w = this.canvas.clientWidth || 1
    const h = this.canvas.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  private tick = () => {
    if (this.destroyed) return
    this.timer.update()
    const t = this.timer.getElapsed()
    const attrBase = (c: Cluster, i: number) => {
      const attr = c.points.geometry.getAttribute('position') as THREE.BufferAttribute
      const arr = attr.array as Float32Array
      for (let p = 0; p < PER_CLUSTER; p++) {
        const phase = c.phases[p]! + t * (1.2 + (p % 5) * 0.08)
        const r = 0.06 + (p % 7) * 0.01
        arr[p * 3] = c.anchor.x + Math.cos(phase) * r
        arr[p * 3 + 1] = c.anchor.y + Math.sin(phase * 1.3) * r * 0.7
        arr[p * 3 + 2] = c.anchor.z + Math.sin(phase) * r * 0.5
      }
      attr.needsUpdate = true
      c.points.rotation.z = Math.sin(t * 0.3 + i) * 0.02
    }
    this.clusters.forEach(attrBase)
    this.renderer.render(this.scene, this.camera)
    this.animId = requestAnimationFrame(this.tick)
  }

  start() {
    if (this.animId != null) return
    this.timer.reset()
    this.animId = requestAnimationFrame(this.tick)
  }

  stop() {
    if (this.animId != null) cancelAnimationFrame(this.animId)
    this.animId = null
  }

  dispose() {
    this.destroyed = true
    this.stop()
    for (const c of this.clusters) {
      this.scene.remove(c.points)
      c.points.geometry.dispose()
      ;(c.points.material as THREE.Material).dispose()
    }
    this.clusters = []
    this.renderer.dispose()
    this.timer.dispose()
  }
}
