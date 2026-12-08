import * as THREE from 'three'

const L = new THREE.Color(0x5b21b6)
const R = new THREE.Color(0xec4899)

function pinch(t: number) {
  const d = Math.abs(t - 0.5) * 2
  return 0.22 + 0.78 * Math.pow(d, 0.68)
}

function edgeFade(t: number) {
  const m = Math.min(t / 0.14, (1 - t) / 0.14, 1)
  return Math.max(0, m)
}

export class StealthWormholeEmblemEngine {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private startTimeMs = performance.now()
  private animId: number | null = null
  private destroyed = false
  private filaments: THREE.Line[] = []
  private spark: THREE.Points

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80)
    this.camera.position.set(0, 0, 7.2)

    const root = new THREE.Group()
    this.filaments = this.buildFilaments()
    this.filaments.forEach((line) => root.add(line))
    this.spark = this.buildSparks()
    root.add(this.spark)

    root.scale.set(1.02, 1.02, 1.02)
    this.scene.add(root)

    this.resize()
    this.start()
  }

  private buildFilaments(): THREE.Line[] {
    const lines: THREE.Line[] = []
    const lanes = 40
    const x0 = -1.12
    const x1 = 1.12
    for (let li = 0; li <= lanes; li++) {
      const lane = -1 + (2 * li) / lanes
      const pos: number[] = []
      const col: number[] = []
      const n = 48
      for (let s = 0; s <= n; s++) {
        const t = s / n
        const x = x0 + (x1 - x0) * t
        const spread = 1.02 * pinch(t) * edgeFade(t)
        const wob = Math.sin(t * Math.PI * 8 + lane * 3) * 0.04
        const y = lane * spread + wob
        const z = Math.sin(t * Math.PI) * 0.38 * (1 - Math.abs(lane) * 0.35)
        pos.push(x, y, z)
        const c = L.clone().lerp(R, t)
        col.push(c.r, c.g, c.b)
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
      const line = new THREE.Line(
        geo,
        new THREE.LineBasicMaterial({
          vertexColors: true,
          transparent: true,
          opacity: 0.12 + 0.82 * Math.pow(1 - Math.abs(lane), 1.15),
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
      )
      lines.push(line)
    }
    return lines
  }

  private buildSparks() {
    const n = 200
    const pos = new Float32Array(n * 3)
    let h = 99101
    const rnd = () => {
      h = (h * 16807) % 2147483647
      return h / 2147483647
    }
    for (let i = 0; i < n; i++) {
      const t = 0.12 + rnd() * 0.76
      const lane = (rnd() * 2 - 1) * 0.94
      const x = -1.05 + 2.1 * ((t - 0.12) / 0.76)
      const y = lane * pinch(t) * 1.02 * edgeFade(t) + (rnd() - 0.5) * 0.08
      const z = (rnd() - 0.5) * 0.3
      pos[i * 3] = x
      pos[i * 3 + 1] = y
      pos[i * 3 + 2] = z
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: 0xffffff,
        size: 0.045,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      })
    )
  }

  resize() {
    const w = this.canvas.clientWidth || 1
    const h = this.canvas.clientHeight || 1
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
  }

  private start() {
    if (this.animId != null) return
    const tick = () => {
      if (this.destroyed) return
      this.animId = requestAnimationFrame(tick)
      const t = (performance.now() - this.startTimeMs) / 1000
      const pulse = 0.9 + Math.sin(t * 2.2) * 0.1
      this.filaments.forEach((line, i) => {
        const mat = line.material as THREE.LineBasicMaterial
        const base = 0.18 + 0.75 * Math.pow(1 - Math.abs(-1 + (2 * i) / this.filaments.length), 1.1)
        mat.opacity = base * pulse * (0.92 + Math.sin(t * 4 + i * 0.15) * 0.08)
      })
      this.spark.rotation.z = Math.sin(t * 0.3) * 0.02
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
