/**
 * 舞台后期与环境：PMREM 环境反射（让青铜 / 鎏金 / 黑曜真正呈现金属质感）+ 辉光合成。
 * 任一环节初始化失败由引擎回退为直接渲染，不影响交互。
 */
import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { RemoteArtifactAnchor, RemoteArtifactKey } from '../types'

export class StagePostFx {
  private composer: EffectComposer
  private bloom: UnrealBloomPass
  private envTex: THREE.Texture

  constructor(renderer: THREE.WebGLRenderer, private scene: THREE.Scene, camera: THREE.Camera) {
    const pmrem = new THREE.PMREMGenerator(renderer)
    const room = new RoomEnvironment()
    this.envTex = pmrem.fromScene(room, 0.04).texture
    room.dispose()
    pmrem.dispose()
    scene.environment = this.envTex
    scene.environmentIntensity = 0.85

    this.composer = new EffectComposer(renderer)
    this.composer.addPass(new RenderPass(scene, camera))
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.32, 0.92)
    this.composer.addPass(this.bloom)
    this.composer.addPass(new OutputPass())
  }

  /** 会话越活跃辉光越盛 */
  setEnergy(energy: number): void {
    this.bloom.strength = 0.12 + energy * 0.06
  }

  setSize(width: number, height: number, pixelRatio: number): void {
    this.composer.setPixelRatio(pixelRatio)
    this.composer.setSize(width, height)
  }

  render(): void {
    this.composer.render()
  }

  dispose(): void {
    this.scene.environment = null
    this.composer.dispose()
    this.envTex.dispose()
  }
}

const stageRedraw = new WeakMap<HTMLCanvasElement, () => void>()

/** 舞台把「再画一帧」挂到画布上，供拖出截图读完后立刻补画。 */
export function bindStageRedraw(canvas: HTMLCanvasElement, redraw: () => void): void {
  stageRedraw.set(canvas, redraw)
}

/**
 * 读 WebGL 画布（drawImage / toDataURL）会让浏览器把当前绘制缓冲清成黑底，
 * 直到下一帧才恢复。截图返回前同步再画一帧，主舞台就不会闪黑。
 */
export function redrawStageCanvas(canvas: HTMLCanvasElement): void {
  stageRedraw.get(canvas)?.()
}

/** 标签锚点落在法宝下方，避免文字压住主体 */
const LABEL_DROP: Record<RemoteArtifactKey, number> = { eye: 1.95, ear: 1.35, mirror: 1.7 }
/** 主体世界半径（含缩放），用来投影拖走后的占位直径 */
const BODY_RADIUS: Record<RemoteArtifactKey, number> = { eye: 1.4, ear: 1.26, mirror: 0.92 }

/**
 * 把三法宝世界坐标投影为屏幕归一化锚点；位移不可感知时返回 null（避免每帧触发 UI 更新）。
 */
export function projectAnchors(
  camera: THREE.Camera,
  positionOf: (key: RemoteArtifactKey) => THREE.Vector3,
  prev: RemoteArtifactAnchor[] | null,
): RemoteArtifactAnchor[] | null {
  const keys: RemoteArtifactKey[] = ['eye', 'ear', 'mirror']
  const anchors = keys.map((key) => {
    const center = positionOf(key).clone()
    const edge = center.clone()
    edge.x += BODY_RADIUS[key]
    center.project(camera)
    edge.project(camera)
    const label = positionOf(key).clone()
    label.y -= LABEL_DROP[key]
    label.project(camera)
    return {
      key,
      x: label.x * 0.5 + 0.5,
      y: -label.y * 0.5 + 0.5,
      cx: center.x * 0.5 + 0.5,
      cy: -center.y * 0.5 + 0.5,
      span: Math.min(0.92, Math.abs(edge.x - center.x)),
      visible: center.z < 1,
    }
  })
  const moved = !prev || anchors.some((a, i) =>
    a.visible !== prev[i].visible
    || Math.abs(a.cx - prev[i].cx) > 0.0015
    || Math.abs(a.cy - prev[i].cy) > 0.0015
    || Math.abs(a.span - prev[i].span) > 0.004)
  return moved ? anchors : null
}
