/**
 * 瞳孔在屏幕上的位置。桌面光束必须从这里射出，和舞台里的粒子激光同一点。
 */
import * as THREE from 'three'
import type { EyePart } from './eyePart'

type Reader = () => { x: number; y: number } | null

const readers = new Set<Reader>()
const pupil = new THREE.Vector3()

export function bindPupilMuzzle(
  canvas: HTMLCanvasElement,
  camera: THREE.PerspectiveCamera,
  eye: EyePart,
): void {
  const read = () => {
    if (!canvas.isConnected) {
      readers.delete(read)
      return null
    }
    eye.getLaserOrigin(pupil)
    pupil.project(camera)
    const rect = canvas.getBoundingClientRect()
    if (rect.width < 2 || rect.height < 2) return null
    return {
      x: rect.left + (pupil.x + 1) * 0.5 * rect.width,
      y: rect.top + (1 - pupil.y) * 0.5 * rect.height,
    }
  }
  readers.add(read)
}

export function readLaserMuzzle(): { x: number; y: number } | null {
  for (const read of readers) {
    const point = read()
    if (point) return point
  }
  return null
}
