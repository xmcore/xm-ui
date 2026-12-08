import { onSettled, type Setter } from '../utils/solidCompat';

export interface UseSphereControlsParams {
  containerRef: () => HTMLDivElement | undefined
  zoomLevel: () => number
  setZoomLevel: Setter<number>
  setDrag: Setter<{ x: number; y: number; isDragging: boolean; startX: number; startY: number; lastX: number; lastY: number; vX: number; vY: number }>
  setKeys: Setter<{ up: boolean; down: boolean; left: boolean; right: boolean }>
  setIsMouseIdle: Setter<boolean>
}

export function useSphereControls(params: UseSphereControlsParams) {
  let isPinching = false
  let idleTimer: ReturnType<typeof setTimeout>

  onSettled(() => {
    let initialPinchDist = -1
    let initialZoomLevel = 1

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length >= 2) {
        isPinching = true
        params.setDrag(d => ({ ...d, isDragging: false }))
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        initialPinchDist = Math.hypot(dx, dy)
        initialZoomLevel = params.zoomLevel()
      }
    }
    const onTouchMove = (e: TouchEvent) => {
      e.preventDefault()
      if (isPinching && e.touches.length >= 2 && initialPinchDist > 0) {
        const dx = e.touches[0].clientX - e.touches[1].clientX
        const dy = e.touches[0].clientY - e.touches[1].clientY
        const currentDist = Math.hypot(dx, dy)
        const targetZoom = initialZoomLevel + (currentDist - initialPinchDist) * 0.005
        params.setZoomLevel(Math.max(0.1, Math.min(3.0, targetZoom)))
      }
    }
    const onTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        isPinching = false
        initialPinchDist = -1
      }
    }

    const el = params.containerRef()
    if (el) {
      el.addEventListener('touchstart', onTouchStart, { passive: false })
      el.addEventListener('touchmove', onTouchMove, { passive: false })
      el.addEventListener('touchend', onTouchEnd)
    }

    const onGlobalMouseMove = () => {
      params.setIsMouseIdle(false)
      clearTimeout(idleTimer)
      idleTimer = setTimeout(() => params.setIsMouseIdle(true), 3000)
    }
    window.addEventListener('mousemove', onGlobalMouseMove)
    onGlobalMouseMove()

    const kd = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') params.setKeys(k => ({ ...k, up: true }))
      if (e.key === 'ArrowDown') params.setKeys(k => ({ ...k, down: true }))
      if (e.key === 'ArrowLeft') params.setKeys(k => ({ ...k, left: true }))
      if (e.key === 'ArrowRight') params.setKeys(k => ({ ...k, right: true }))
    }
    const ku = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp') params.setKeys(k => ({ ...k, up: false }))
      if (e.key === 'ArrowDown') params.setKeys(k => ({ ...k, down: false }))
      if (e.key === 'ArrowLeft') params.setKeys(k => ({ ...k, left: false }))
      if (e.key === 'ArrowRight') params.setKeys(k => ({ ...k, right: false }))
    }
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)

    return () => {
      if (el) {
        el.removeEventListener('touchstart', onTouchStart)
        el.removeEventListener('touchmove', onTouchMove)
        el.removeEventListener('touchend', onTouchEnd)
      }
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('mousemove', onGlobalMouseMove)
      clearTimeout(idleTimer)
    };
  })

  return {
    getIsPinching: () => isPinching,
  }
}
