import * as THREE from 'three'
import { ARTIFACT_LASER_EVENT } from './eyeLaserFx'
import { isPointerInAppSidebar, isUiChromePointerTarget } from './stageUiChrome'
import type { EarPart } from './earPart'
import type { EyePart } from './eyePart'
import type { MirrorPart } from './mirrorPart'
import type { RemoteArtifactKey, RemoteArtifactStageCallbacks } from '../types'

export type ArtifactPointerHost = {
  canvas: HTMLCanvasElement
  camera: THREE.PerspectiveCamera
  raycaster: THREE.Raycaster
  pointer: THREE.Vector2
  pointerNorm: { x: number; y: number }
  hitMap: Map<THREE.Object3D, RemoteArtifactKey>
  eye: EyePart
  ear: EarPart
  mirror: MirrorPart
  getDragging(): boolean
  setDragging(v: boolean): void
  getHovered(): RemoteArtifactKey | null
  setHovered(v: RemoteArtifactKey | null): void
  getFocused(): RemoteArtifactKey | null
  setFocused(v: RemoteArtifactKey | null): void
  getYawTarget(): number
  setYawTarget(v: number): void
  cbs: RemoteArtifactStageCallbacks
  fireEyeLaser: () => void
  blurFocus: () => void
}

function syncPointerFromClient(host: ArtifactPointerHost, clientX: number, clientY: number): void {
  const rect = host.canvas.getBoundingClientRect()
  if (rect.width <= 0 || rect.height <= 0) return
  const nx = (clientX - rect.left) / rect.width
  const ny = (clientY - rect.top) / rect.height
  host.pointer.set(nx * 2 - 1, -(ny * 2 - 1))
  host.pointerNorm.x = nx * 2 - 1
  host.pointerNorm.y = -(ny * 2 - 1)
}

function pickArtifact(host: ArtifactPointerHost): RemoteArtifactKey | null {
  host.raycaster.setFromCamera(host.pointer, host.camera)
  const hits = host.raycaster.intersectObjects([...host.hitMap.keys()], false)
  for (const h of hits) {
    const key = host.hitMap.get(h.object)
    if (key) return key
  }
  return null
}

export type ArtifactPointerHandlers = {
  onPointerMove: (e: PointerEvent) => void
  onPointerDown: (e: PointerEvent) => void
  onPointerUp: (e: PointerEvent) => void
  onPointerLeave: () => void
  onWheel: (e: WheelEvent) => void
  onKeyDown: (e: KeyboardEvent) => void
  onGlobalLaser: (e: Event) => void
  onDocPointerDown: (e: PointerEvent) => void
}

export function createArtifactPointerHandlers(host: ArtifactPointerHost): ArtifactPointerHandlers {
  const updatePointer = (e: PointerEvent) => syncPointerFromClient(host, e.clientX, e.clientY)
  let pending: RemoteArtifactKey | null = null
  let downX = 0
  let downY = 0

  return {
    onPointerMove: (e: PointerEvent) => {
      updatePointer(e)
      if (host.getDragging()) {
        host.setYawTarget(THREE.MathUtils.clamp(host.getYawTarget() + e.movementX * 0.003, -0.6, 0.6))
        return
      }
      const key = pickArtifact(host)
      if (key !== host.getHovered()) {
        host.setHovered(key)
        host.eye.setHighlight(key === 'eye')
        host.ear.setHighlight(key === 'ear')
        host.mirror.setHighlight(key === 'mirror')
        host.canvas.style.cursor = key ? 'pointer' : 'grab'
        host.cbs.onHover?.(key)
      }
    },
    onPointerDown: (e: PointerEvent) => {
      updatePointer(e)
      host.fireEyeLaser()
      const key = pickArtifact(host)
      if (key) {
        host.cbs.onArtifactPointerDown?.(key, e)
        pending = key
        downX = e.clientX
        downY = e.clientY
        return
      }
      pending = null
      if (host.getFocused()) {
        host.blurFocus()
        return
      }
      host.setDragging(true)
      host.canvas.style.cursor = 'grabbing'
    },
    onPointerUp: (e: PointerEvent) => {
      const key = pending
      pending = null
      host.setDragging(false)
      host.canvas.style.cursor = host.getHovered() ? 'pointer' : 'grab'
      if (!key || Math.hypot(e.clientX - downX, e.clientY - downY) > 8) return
      if (host.getFocused() === key) host.blurFocus()
      else {
        host.setFocused(key)
        host.cbs.onFocus?.(key)
      }
    },
    onPointerLeave: () => {
      pending = null
      host.setDragging(false)
      if (host.getHovered()) {
        host.setHovered(null)
        host.eye.setHighlight(false)
        host.ear.setHighlight(false)
        host.mirror.setHighlight(false)
        host.cbs.onHover?.(null)
      }
    },
    onWheel: (e: WheelEvent) => {
      const target = host.getFocused() || host.getHovered()
      if (!target) return
      e.preventDefault()
      host.cbs.onWheelAdjust?.(target, e.deltaY < 0 ? 1 : -1)
    },
    onKeyDown: (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !host.getFocused()) return
      e.preventDefault()
      host.blurFocus()
    },
    onGlobalLaser: (e: Event) => {
      const ce = e as CustomEvent<{ clientX: number; clientY: number }>
      const { clientX, clientY } = ce.detail ?? {}
      if (clientX == null) return
      syncPointerFromClient(host, clientX, clientY)
      host.fireEyeLaser()
    },
    onDocPointerDown: (e: PointerEvent) => {
      if (isUiChromePointerTarget(e.target)) return
      if (isPointerInAppSidebar(e.clientX, e.clientY)) return
      const el = e.target as HTMLElement
      if (el?.closest?.('.xm-stealth-well')) return
      if (e.target === host.canvas) return
      const rect = host.canvas.getBoundingClientRect()
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) return
      syncPointerFromClient(host, e.clientX, e.clientY)
      host.fireEyeLaser()
    },
  }
}

export function bindArtifactPointerHandlers(
  host: ArtifactPointerHost,
  handlers: ArtifactPointerHandlers,
): () => void {
  const el = host.canvas
  el.addEventListener('pointermove', handlers.onPointerMove)
  el.addEventListener('pointerdown', handlers.onPointerDown)
  el.addEventListener('pointerup', handlers.onPointerUp)
  el.addEventListener('pointerleave', handlers.onPointerLeave)
  el.addEventListener('wheel', handlers.onWheel, { passive: false })
  window.addEventListener('keydown', handlers.onKeyDown)
  window.addEventListener(ARTIFACT_LASER_EVENT, handlers.onGlobalLaser as EventListener)
  document.addEventListener('pointerdown', handlers.onDocPointerDown, true)
  return () => {
    el.removeEventListener('pointermove', handlers.onPointerMove)
    el.removeEventListener('pointerdown', handlers.onPointerDown)
    el.removeEventListener('pointerup', handlers.onPointerUp)
    el.removeEventListener('pointerleave', handlers.onPointerLeave)
    el.removeEventListener('wheel', handlers.onWheel)
    window.removeEventListener('keydown', handlers.onKeyDown)
    window.removeEventListener(ARTIFACT_LASER_EVENT, handlers.onGlobalLaser as EventListener)
    document.removeEventListener('pointerdown', handlers.onDocPointerDown, true)
  }
}