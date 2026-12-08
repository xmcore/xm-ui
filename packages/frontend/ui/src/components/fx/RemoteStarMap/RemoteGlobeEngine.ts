import * as THREE from 'three'
import { PresenceMarkersLayer } from './presenceMarkers'
import { NerveArcRuntime } from './nerveArcRuntime'
import { buildTechGlobe, fitGlobeInView, type TechGlobeBuild } from './techGlobeMesh'
import { buildStarfieldAura, type StarfieldAuraBuild } from './starfieldAura'
import type {
  GlobePowerMode,
  NerveLinkSpec,
  RemoteGlobeEngineOptions,
  StarMapPresenceNode,
} from './types'
import { parseBrandColor } from './geoMath'

/**
 * 远控星图地球引擎 — 矢量球 + 远景氛围 + 滚轮缩放
 */
export class RemoteGlobeEngine {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private tech: TechGlobeBuild
  private aura: StarfieldAuraBuild
  private markers: PresenceMarkersLayer
  private nerve: NerveArcRuntime
  private radius: number
  private animId: number | null = null
  private running = false
  private destroyed = false
  private autoRotate: boolean
  private interactive: boolean
  private nodes: StarMapPresenceNode[] = []
  private link: NerveLinkSpec | null = null
  private drag = { active: false, lx: 0, ly: 0 }
  private rotY = 0.35
  private rotX = 0.16
  private zoom = 1
  private viewW = 1
  private viewH = 1
  private globeRoot = new THREE.Group()
  private raycaster = new THREE.Raycaster()
  private pointer = new THREE.Vector2()
  private canvas: HTMLCanvasElement
  private powerMode: GlobePowerMode
  private immersive: boolean
  onNodeClick?: (id: string) => void

  constructor(canvas: HTMLCanvasElement, options: RemoteGlobeEngineOptions = {}) {
    this.canvas = canvas
    this.radius = options.radius ?? 1.35
    this.autoRotate = options.autoRotate !== false
    this.interactive = options.interactive !== false
    this.powerMode = options.powerMode || 'full'
    this.immersive = !!options.immersive
    const brand = parseBrandColor(options.brandColor)

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: this.powerMode === 'full',
      alpha: true,
      powerPreference: 'low-power',
    })
    const maxPr = this.powerMode === 'eco' ? 1.25 : 2
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPr))
    this.renderer.setClearColor(0x000000, 0)

    this.camera = new THREE.PerspectiveCamera(this.immersive ? 36 : 40, 1, 0.1, 100)
    this.camera.position.set(0, 0.1, 5)

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.95))
    const key = new THREE.DirectionalLight(0xffffff, 0.55)
    key.position.set(2.5, 2.2, 3.5)
    this.scene.add(key)
    this.scene.add(new THREE.HemisphereLight(0xe0f2fe, 0xf8fafc, 0.65))

    this.aura = buildStarfieldAura(brand, { eco: this.powerMode === 'eco' })
    this.scene.add(this.aura.group)

    this.tech = buildTechGlobe(this.radius, brand, { eco: this.powerMode === 'eco' })
    this.globeRoot.add(this.tech.group)
    this.markers = new PresenceMarkersLayer(this.radius, options.brandColor)
    this.globeRoot.add(this.markers.group)
    this.nerve = new NerveArcRuntime(this.radius, options.brandColor, this.powerMode)
    this.globeRoot.add(this.nerve.group)
    this.scene.add(this.globeRoot)

    this.bindPointer()
    this.start()
  }

  setNodes(nodes: StarMapPresenceNode[]) {
    this.nodes = nodes
    this.markers.sync(nodes)
  }

  setNerve(link: NerveLinkSpec | null) {
    this.link = link
  }

  setBrandColor(color?: string) {
    this.markers.setBrandColor(color)
    this.nerve.setBrandColor(color)
  }

  setPowerMode(mode: GlobePowerMode) {
    this.powerMode = mode
    this.nerve.setPowerMode(mode)
    const maxPr = mode === 'eco' ? 1.25 : 2
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPr))
  }

  setPaused(paused: boolean) {
    if (paused) this.stop()
    else this.start()
  }

  setZoom(zoom: number) {
    this.zoom = Math.min(2.2, Math.max(0.55, zoom))
    this.applyFit()
  }

  getZoom() {
    return this.zoom
  }

  resize(w: number, h: number) {
    if (w <= 0 || h <= 0) return
    this.viewW = w
    this.viewH = h
    this.renderer.setSize(w, h, false)
    this.applyFit()
  }

  private applyFit() {
    fitGlobeInView(
      this.camera,
      this.radius,
      this.viewW,
      this.viewH,
      this.immersive ? 1.38 : 1.32,
      this.zoom
    )
  }

  start() {
    if (this.running || this.destroyed) return
    this.running = true
    const loop = (t: number) => {
      if (!this.running) return
      this.animId = requestAnimationFrame(loop)
      const sec = t * 0.001
      if (this.autoRotate && !this.drag.active) this.rotY += 0.0015
      this.globeRoot.rotation.y = this.rotY
      this.globeRoot.rotation.x = this.rotX
      this.aura.tick(sec)
      this.tech.tick(sec)
      this.markers.tick(sec)
      const from = this.link ? this.markers.getPosition(this.link.fromId) : null
      const to = this.link ? this.markers.getPosition(this.link.toId) : null
      this.nerve.update(this.link, from, to, sec)
      this.renderer.render(this.scene, this.camera)
    }
    this.animId = requestAnimationFrame(loop)
  }

  stop() {
    this.running = false
    if (this.animId != null) cancelAnimationFrame(this.animId)
    this.animId = null
  }

  destroy() {
    this.destroyed = true
    this.stop()
    this.unbindPointer()
    this.markers.dispose()
    this.nerve.dispose()
    this.tech.dispose()
    this.aura.dispose()
    this.renderer.dispose()
  }

  private bindPointer() {
    if (!this.interactive) return
    this.canvas.addEventListener('pointerdown', this.onDown)
    this.canvas.addEventListener('pointermove', this.onMove)
    this.canvas.addEventListener('pointerup', this.onUp)
    this.canvas.addEventListener('pointerleave', this.onUp)
    this.canvas.addEventListener('click', this.onClick)
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false })
  }

  private unbindPointer() {
    this.canvas.removeEventListener('pointerdown', this.onDown)
    this.canvas.removeEventListener('pointermove', this.onMove)
    this.canvas.removeEventListener('pointerup', this.onUp)
    this.canvas.removeEventListener('pointerleave', this.onUp)
    this.canvas.removeEventListener('click', this.onClick)
    this.canvas.removeEventListener('wheel', this.onWheel)
  }

  private onWheel = (e: WheelEvent) => {
    e.preventDefault()
    const dir = e.deltaY > 0 ? -1 : 1
    this.setZoom(this.zoom * (1 + dir * 0.09))
  }

  private onDown = (e: PointerEvent) => {
    this.drag.active = true
    this.drag.lx = e.clientX
    this.drag.ly = e.clientY
    this.canvas.setPointerCapture?.(e.pointerId)
  }

  private onMove = (e: PointerEvent) => {
    if (!this.drag.active) return
    const dx = e.clientX - this.drag.lx
    const dy = e.clientY - this.drag.ly
    this.drag.lx = e.clientX
    this.drag.ly = e.clientY
    this.rotY += dx * 0.005
    this.rotX = Math.max(-0.75, Math.min(0.75, this.rotX + dy * 0.005))
  }

  private onUp = () => {
    this.drag.active = false
  }

  private onClick = (e: MouseEvent) => {
    if (!this.onNodeClick) return
    const rect = this.canvas.getBoundingClientRect()
    this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1
    this.raycaster.setFromCamera(this.pointer, this.camera)
    const id = this.markers.pick(this.raycaster)
    if (id) this.onNodeClick(id)
  }
}
