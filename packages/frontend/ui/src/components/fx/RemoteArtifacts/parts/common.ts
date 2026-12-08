/**
 * 三法宝舞台公共工具：颜色解析、发光精灵贴图、资源释放。
 */
import * as THREE from 'three'

export function parseHexColor(hex: string, fallback = 0x9333ea): THREE.Color {
  try {
    if (hex && /^#?[0-9a-f]{3,8}$/i.test(hex.trim())) {
      return new THREE.Color(hex.trim().startsWith('#') ? hex.trim() : `#${hex.trim()}`)
    }
  } catch { /* fall through */ }
  return new THREE.Color(fallback)
}

/** 生成径向渐变发光贴图（additive 精灵用） */
export function makeGlowTexture(inner = '#ffffff'): THREE.Texture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  grad.addColorStop(0, inner)
  grad.addColorStop(0.35, 'rgba(255,255,255,0.55)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function makeGlowSprite(color: THREE.Color, scale: number, opacity = 0.9): THREE.Sprite {
  const material = new THREE.SpriteMaterial({
    map: makeGlowTexture(),
    color,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  })
  const sprite = new THREE.Sprite(material)
  sprite.scale.setScalar(scale)
  return sprite
}

/** 深度释放一棵子树的几何体与材质 */
export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    const mat = (mesh as THREE.Mesh).material
    if (Array.isArray(mat)) mat.forEach((m) => disposeMaterial(m))
    else if (mat) disposeMaterial(mat)
    const sprite = obj as THREE.Sprite
    if (sprite.isSprite && sprite.material) disposeMaterial(sprite.material)
  })
}

function disposeMaterial(mat: THREE.Material): void {
  const anyMat = mat as unknown as Record<string, { dispose?: () => void } | undefined>
  for (const key of ['map', 'emissiveMap', 'alphaMap', 'envMap', 'normalMap']) {
    const tex = anyMat[key]
    if (tex && typeof tex.dispose === 'function') tex.dispose()
  }
  mat.dispose()
}

/** 平滑插值（帧率无关） */
export function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt))
}
