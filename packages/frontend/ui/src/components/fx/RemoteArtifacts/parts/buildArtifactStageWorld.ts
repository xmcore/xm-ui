import * as THREE from 'three'
import { BridgePart } from './bridgePart'
import { EarPart } from './earPart'
import { EyePart } from './eyePart'
import { EyeLaserFx } from './eyeLaserFx'
import { MirrorPart } from './mirrorPart'
import { SkyPart } from './skyPart'
import { bindPupilMuzzle } from './laserMuzzle'
import { bindStageRedraw, StagePostFx } from './postFx'
import { StealthBlackHoleBackdrop } from '../../StealthPortal/stealthBlackHoleBackdrop'
import type { RemoteArtifactKey } from '../types'

export type ArtifactStageWorld = {
  renderer: THREE.WebGLRenderer
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  sky: SkyPart
  eye: EyePart
  ear: EarPart
  mirror: MirrorPart
  bridge: BridgePart
  eyeLaser: EyeLaserFx
  backdrop: StealthBlackHoleBackdrop
  fx: StagePostFx | null
  hitMap: Map<THREE.Object3D, RemoteArtifactKey>
}

/** WKWebView 对 preserveDrawingBuffer 和半精度离屏缓冲经常合成出空白画布 */
function isWebKitShell(): boolean {
  return typeof navigator !== 'undefined' && /Macintosh|Mac OS X/i.test(navigator.userAgent || '')
}

function createStageRenderer(canvas: HTMLCanvasElement): THREE.WebGLRenderer {
  const shared = { canvas, alpha: true as const }
  const attempts: THREE.WebGLRendererParameters[] = isWebKitShell()
    ? [{ ...shared, antialias: false, powerPreference: 'low-power', preserveDrawingBuffer: false }]
    : [{ ...shared, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }]
  let last: unknown
  for (const params of attempts) {
    try {
      return new THREE.WebGLRenderer(params)
    } catch (err) {
      last = err
    }
  }
  throw last instanceof Error ? last : new Error('WebGL 上下文创建失败')
}

export function buildArtifactStageWorld(
  canvas: HTMLCanvasElement,
  brand: THREE.Color,
  onLaserImpact: () => void,
): ArtifactStageWorld {
  const renderer = createStageRenderer(canvas)
  renderer.setClearColor(0x05050a, 0)
  const ratioCap = isWebKitShell() ? 1 : 2
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratioCap))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
  camera.position.set(0, -0.15, 9)

  const scene = new THREE.Scene()
  scene.add(new THREE.AmbientLight(0x8d97ab, 0.28))
  const key = new THREE.DirectionalLight(0xfff6ea, 2.4)
  key.position.set(4.2, 6.5, 7)
  scene.add(key)
  const fill = new THREE.DirectionalLight(0xb7c6dc, 0.45)
  fill.position.set(-6, 1.2, 4)
  scene.add(fill)
  const rim = new THREE.PointLight(0xffe7c4, 6, 28)
  rim.position.set(-3.2, 2.4, 5)
  scene.add(rim)

  const sky = new SkyPart(brand)
  const backdrop = new StealthBlackHoleBackdrop(`#${brand.getHexString()}`)
  const eye = new EyePart(brand)
  eye.attachCatchLight(scene)
  const ear = new EarPart(brand)
  const mirror = new MirrorPart(brand)
  const bridge = new BridgePart(brand, ear.focusPosition, eye.root.position, mirror.focusPosition)
  const eyeLaser = new EyeLaserFx(brand)
  eyeLaser.onImpact = onLaserImpact
  scene.add(sky.root, backdrop.root, bridge.root, ear.root, mirror.root, eye.root, eyeLaser.root)

  let fx: StagePostFx | null = null
  // 苹果 WKWebView 的半精度辉光合成会把整帧合成成透明，模型看不见。直接画主场景。
  if (!isWebKitShell()) {
    try {
      fx = new StagePostFx(renderer, scene, camera)
    } catch (err) {
      console.warn('[RemoteArtifactStage] 后期合成不可用，回退直接渲染:', err)
    }
  }

  const hitMap = new Map<THREE.Object3D, RemoteArtifactKey>()
  const register = (objs: THREE.Object3D[], key: RemoteArtifactKey) => objs.forEach((o) => hitMap.set(o, key))
  register(eye.hit, 'eye')
  register(ear.hit, 'ear')
  register(mirror.hit, 'mirror')

  bindStageRedraw(canvas, () => (fx ? fx.render() : renderer.render(scene, camera)))
  bindPupilMuzzle(canvas, camera, eye)

  return { renderer, scene, camera, sky, eye, ear, mirror, bridge, eyeLaser, backdrop, fx, hitMap }
}