/** 三法宝主舞台引擎：单 WebGL，相机、拾取、聚焦与渲染。 */
import * as THREE from 'three'
import { parseHexColor } from './parts/common'
import { ArtifactLift } from './parts/artifactLift'
import { buildArtifactStageWorld } from './parts/buildArtifactStageWorld'
import { bindArtifactPointerHandlers, createArtifactPointerHandlers, type ArtifactPointerHost } from './parts/artifactStagePointer'
import { EarPart } from './parts/earPart'
import { EyePart } from './parts/eyePart'
import { EyeLaserFx } from './parts/eyeLaserFx'
import { MirrorPart } from './parts/mirrorPart'
import { SkyPart } from './parts/skyPart'
import { BridgePart } from './parts/bridgePart'
import { artifactFocusPosition, emitArtifactAnchors, stepStageCamera, type StageCameraRig } from './parts/stageCameraRig'
import { fireArtifactEyeLaser } from './parts/stageLaserAim'
import { playDesktopZap } from './parts/screenBeam'
import { StagePostFx } from './parts/postFx'
import { StealthBlackHoleBackdrop } from '../StealthPortal/stealthBlackHoleBackdrop'
import { type RemoteArtifactKey, type RemoteArtifactStageState, type RemoteArtifactStageCallbacks, type RemoteArtifactAnchor } from './types'

export class RemoteArtifactStageEngine {
  private renderer: THREE.WebGLRenderer
  private scene: THREE.Scene
  private camera: THREE.PerspectiveCamera
  private timer = new THREE.Timer()
  private raycaster = new THREE.Raycaster()
  private pointer = new THREE.Vector2()
  private pointerNorm = { x: 0, y: 0 }
  private animId: number | null = null
  private destroyed = false
  private unbindPointer: (() => void) | null = null

  private sky: SkyPart
  private eye: EyePart
  private ear: EarPart
  private mirror: MirrorPart
  private bridge: BridgePart
  private eyeLaser: EyeLaserFx
  private backdrop: StealthBlackHoleBackdrop
  private laserOrigin = new THREE.Vector3()
  private laserTarget = new THREE.Vector3()
  private shakeAmp = 0
  private shakeVec = new THREE.Vector3()
  private hitMap: Map<THREE.Object3D, RemoteArtifactKey>

  private hovered: RemoteArtifactKey | null = null
  private focused: RemoteArtifactKey | null = null
  private fx: StagePostFx | null = null
  private camTarget = new THREE.Vector3(0, -0.75, 0)
  private camPos = new THREE.Vector3(0, -0.15, 9)
  private state: RemoteArtifactStageState
  private dragging = false
  private yaw = 0
  private yawTarget = 0
  private lastAnchors: RemoteArtifactAnchor[] | null = null
  private rendered = false
  private readySent = false
  private focusLock: RemoteArtifactKey | null = null
  private lift = new ArtifactLift()
  private fit = 1
  private pointerBridge: ArtifactPointerHost

  constructor(
    private canvas: HTMLCanvasElement,
    state: RemoteArtifactStageState,
    private cbs: RemoteArtifactStageCallbacks,
  ) {
    this.state = state
    const brand = parseHexColor(state.brandColor)
    const world = buildArtifactStageWorld(canvas, brand, () => {
      this.shakeAmp = Math.max(this.shakeAmp, 0.14)
      playDesktopZap()
    })
    this.renderer = world.renderer
    this.scene = world.scene
    this.camera = world.camera
    this.sky = world.sky
    this.eye = world.eye
    this.ear = world.ear
    this.mirror = world.mirror
    this.bridge = world.bridge
    this.eyeLaser = world.eyeLaser
    this.backdrop = world.backdrop
    this.fx = world.fx
    this.hitMap = world.hitMap
    this.pointerBridge = this.createPointerBridge()

    this.applyState(state)
    this.bindEvents()
    this.resize()
    this.start()
  }

  applyState(state: RemoteArtifactStageState): void {
    const brandChanged = state.brandColor !== this.state.brandColor
    this.state = state
    if (brandChanged) {
      const c = parseHexColor(state.brandColor)
      this.sky.setBrand(state.brandColor)
      this.eye.setBrand(c)
      this.ear.setBrand(c)
      this.mirror.setBrand(c)
      this.bridge.setBrand(c)
      this.eyeLaser.setBrand(c)
      this.backdrop.setBrand(state.brandColor)
    }
    this.eye.setQuality(state.quality)
    this.eye.setStream(state.remoteStream ?? null)
    this.ear.setEnabled(state.audioEnabled)
    this.mirror.setVeilActive(state.veilActive)
    this.bridge.setMode(state.mode)
  }

  setAudioLevel(level: number): void {
    this.ear.setLevel(level)
  }

  focus(key: RemoteArtifactKey | null): void {
    this.focused = key
    if (!key) this.yawTarget = 0
  }
  setLifted(key: RemoteArtifactKey | null): void {
    this.lift.set(key)
  }
  setHidden(keys: readonly RemoteArtifactKey[]): void {
    const locked = this.focusLock
    const off = (key: RemoteArtifactKey) => keys.includes(key) || (locked != null && locked !== key)
    this.eye.root.visible = !off('eye')
    this.ear.root.visible = !off('ear')
    this.mirror.root.visible = !off('mirror')
    this.backdrop.root.visible = locked == null || locked === 'eye'
    this.sky.root.visible = locked == null
    this.bridge.root.visible = locked == null
  }

  lockFocus(key: RemoteArtifactKey | null): void {
    this.focusLock = key
    if (key) this.focus(key)
    const others = (['eye', 'ear', 'mirror'] as const).filter((item) => item !== key)
    this.setHidden(key ? others : [])
  }

  private createPointerBridge(): ArtifactPointerHost {
    return {
      canvas: this.canvas,
      camera: this.camera,
      raycaster: this.raycaster,
      pointer: this.pointer,
      pointerNorm: this.pointerNorm,
      hitMap: this.hitMap,
      eye: this.eye,
      ear: this.ear,
      mirror: this.mirror,
      cbs: this.cbs,
      fireEyeLaser: () => this.fireEyeLaser(),
      blurFocus: () => this.blurFocus(),
      getDragging: () => this.dragging,
      setDragging: (v) => { this.dragging = v },
      getHovered: () => this.hovered,
      setHovered: (v) => { this.hovered = v },
      getFocused: () => this.focused,
      setFocused: (v) => { this.focused = v },
      getYawTarget: () => this.yawTarget,
      setYawTarget: (v) => { this.yawTarget = v },
    }
  }

  private blurFocus(): void {
    if (this.focusLock || !this.focused) return
    this.focused = null
    this.yawTarget = 0
    this.cbs.onFocus?.(null)
  }

  private bindEvents(): void {
    const handlers = createArtifactPointerHandlers(this.pointerBridge)
    this.unbindPointer = bindArtifactPointerHandlers(this.pointerBridge, handlers)
  }

  private fireEyeLaser(): void {
    fireArtifactEyeLaser({
      state: this.state,
      eye: this.eye,
      laser: this.eyeLaser,
      raycaster: this.raycaster,
      pointer: this.pointer,
      camera: this.camera,
      fx: this.fx,
      origin: this.laserOrigin,
      target: this.laserTarget,
      onShake: (amp) => {
        this.shakeAmp = Math.max(this.shakeAmp, amp)
      },
    })
  }

  private cameraRig(): StageCameraRig {
    return {
      camera: this.camera,
      camTarget: this.camTarget,
      camPos: this.camPos,
      shakeAmp: this.shakeAmp,
      shakeVec: this.shakeVec,
      focused: this.focused,
      yaw: this.yaw,
      yawTarget: this.yawTarget,
      pointerNorm: this.pointerNorm,
      fit: this.fit,
      solo: Boolean(this.focusLock),
    }
  }

  private focusPositionFor = (key: RemoteArtifactKey): THREE.Vector3 =>
    artifactFocusPosition(key, this.eye, this.ear, this.mirror)

  private updateCamera(dt: number): void {
    const rig = this.cameraRig()
    stepStageCamera(rig, dt, this.focusPositionFor)
    this.shakeAmp = rig.shakeAmp
    this.yaw = rig.yaw
  }

  private emitAnchors(): void {
    this.lastAnchors = emitArtifactAnchors(this.camera, this.focusPositionFor, this.lastAnchors, this.cbs.onAnchors)
  }

  private loop = () => {
    if (this.destroyed) return
    this.timer.update()
    const dt = Math.min(this.timer.getDelta(), 0.05)
    const time = this.timer.getElapsed()
    const paused = !!this.state.paused
    if (!paused) {
      const energy = this.state.mode === 'connected' ? 0.9 : this.state.mode === 'idle' ? 0.15 : 0.5
      this.sky.update(time, energy)
      const roots: [RemoteArtifactKey, THREE.Object3D][] = [['eye', this.eye.root], ['ear', this.ear.root], ['mirror', this.mirror.root]]
      this.lift.undo(roots)
      this.eye.update(dt, time, this.pointerNorm, this.focusLock ? 1 : this.focused === 'eye' ? 1.15 : 1, this.camera, Boolean(this.focusLock))
      this.ear.update(dt, time)
      this.mirror.update(dt, time)
      this.lift.apply(roots, dt)
      this.bridge.update(dt)
      this.eyeLaser.update(dt)
      this.fx?.setEnergy(energy)
    }
    if (!paused || !this.rendered) {
      this.updateCamera(dt)
      this.backdrop.update(time, this.camera)
      this.emitAnchors()
      if (this.fx) this.fx.render()
      else       this.renderer.render(this.scene, this.camera)
      this.rendered = true
      if (!this.readySent) {
        this.readySent = true
        this.cbs.onReady?.()
      }
    }
    this.animId = requestAnimationFrame(this.loop)
  }

  private start(): void {
    if (this.animId == null) {
      this.timer.reset()
      this.animId = requestAnimationFrame(this.loop)
    }
  }

  resize(): void {
    const rect = this.canvas.getBoundingClientRect()
    const w = Math.max(1, rect.width)
    const h = Math.max(1, rect.height)
    this.renderer.setSize(w, h, false)
    this.fx?.setSize(w, h, this.renderer.getPixelRatio())
    this.camera.aspect = w / h
    this.fit = THREE.MathUtils.clamp(1.75 / (w / h), 1, 2.6)
    this.camera.updateProjectionMatrix()
    this.rendered = false
  }

  dispose(): void {
    this.destroyed = true
    if (this.animId != null) cancelAnimationFrame(this.animId)
    this.unbindPointer?.()
    this.sky.dispose()
    this.eye.dispose()
    this.ear.dispose()
    this.mirror.dispose()
    this.bridge.dispose()
    this.eyeLaser.dispose()
    this.backdrop.dispose()
    this.fx?.dispose()
    this.renderer.dispose()
    this.timer.dispose()
  }
}