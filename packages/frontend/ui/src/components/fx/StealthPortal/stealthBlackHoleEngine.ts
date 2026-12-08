import * as THREE from 'three'
import { createBlackHoleDiskMaterial } from './stealthBlackHoleShader'

export class StealthBlackHoleEngine {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.OrthographicCamera
  private startTimeMs = performance.now()
  private animId: number | null = null
  private destroyed = false
  private diskMat: THREE.ShaderMaterial
  private dust: THREE.Points
  private dustGeo: THREE.BufferGeometry
  private intensity = 0.55

  constructor(
    private canvas: HTMLCanvasElement,
    brandHex?: string
  ) {
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    this.camera = new THREE.OrthographicCamera(-1.1, 1.1, 1.1, -1.1, 0.1, 10)
    this.camera.position.z = 2

    this.diskMat = createBlackHoleDiskMaterial(brandHex || '#9333EA')
    const disk = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), this.diskMat)
    this.scene.add(disk)

    const dustCount = 420
    const pos = new Float32Array(dustCount * 3)
    for (let i = 0; i < dustCount; i++) {
      const ang = Math.random() * Math.PI * 2
      const rad = 0.55 + Math.random() * 0.62
      pos[i * 3] = Math.cos(ang) * rad
      pos[i * 3 + 1] = Math.sin(ang) * rad
      pos[i * 3 + 2] = 0.02
    }
    this.dustGeo = new THREE.BufferGeometry()
    this.dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    this.dust = new THREE.Points(
      this.dustGeo,
      new THREE.PointsMaterial({
        color: 0xf8fafc,
        size: 0.018,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    this.scene.add(this.dust)

    this.resize()
    this.start()
  }

  setIntensity(v: number) {
    this.intensity = Math.max(0.15, Math.min(1, v))
  }

  resize() {
    const w = this.canvas.clientWidth || 1
    const h = this.canvas.clientHeight || 1
    this.renderer.setSize(w, h, false)
    const aspect = w / h
    const span = 1.1
    this.camera.left = -span * aspect
    this.camera.right = span * aspect
    this.camera.top = span
    this.camera.bottom = -span
    this.camera.updateProjectionMatrix()
  }

  private start() {
    if (this.animId != null) return
    const tick = () => {
      if (this.destroyed) return
      this.animId = requestAnimationFrame(tick)
      const t = (performance.now() - this.startTimeMs) / 1000
      this.diskMat.uniforms.uTime.value = t
      const dmat = this.dust.material as THREE.PointsMaterial
      dmat.opacity = 0.32 + this.intensity * 0.45
      this.dust.rotation.z = t * 0.03
      this.renderer.render(this.scene, this.camera)
    }
    tick()
  }

  dispose() {
    this.destroyed = true
    if (this.animId != null) cancelAnimationFrame(this.animId)
    this.renderer.dispose()
    this.dustGeo.dispose()
    this.diskMat.dispose()
  }
}
