/**
 * 浏览器内用 **与首页相同** 的 EyePart + RoomEnvironment 烘焙 1024 Logo PNG。
 * 供开发者工具页导出后：`pnpm tauri icon src-tauri/logo.svg`（或 logo.png）。
 */
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EyePart } from './parts/eyePart'
import { EYE_VISUAL_SPEC } from './eyeVisualSpec'
import { parseHexColor } from './parts/common'

export type EyeLogoBakeOptions = {
  brandColor?: string
  size?: number
}

/** 离屏渲染单帧，返回 PNG Blob（与首页千里眼同材质 / 同几何） */
export async function captureEyeLogoPng(options: EyeLogoBakeOptions = {}): Promise<Blob> {
  const size = options.size ?? EYE_VISUAL_SPEC.logo.size
  const brand = parseHexColor(options.brandColor ?? EYE_VISUAL_SPEC.brandDefault)

  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
  renderer.setSize(size, size)
  renderer.setPixelRatio(1)
  renderer.setClearColor(0x000000, 0)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.15

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  scene.environmentIntensity = 0.5
  room.dispose()
  pmrem.dispose()

  scene.add(new THREE.AmbientLight(0x404a6a, 1.1))
  const key = new THREE.PointLight(brand.getHex(), 2.4, 60)
  key.position.set(4, 6, 8)
  scene.add(key)
  const rim = new THREE.PointLight(0xffe4a8, 1.6, 60)
  rim.position.set(-6, 2, 4)
  scene.add(rim)

  const eye = new EyePart(brand)
  eye.attachCatchLight(scene)
  eye.setRingsVisible(false)
  eye.root.scale.setScalar(3.1)
  scene.add(eye.root)

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200)
  camera.position.set(0, -0.15, 9)
  camera.lookAt(0, 0.4, 0)

  eye.update(1 / 60, 0, { x: 0, y: 0 }, 1, camera)

  renderer.render(scene, camera)

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png')
  })

  eye.dispose()
  renderer.dispose()
  return blob
}

export function downloadEyeLogoPng(blob: Blob, filename = 'logo.png'): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}