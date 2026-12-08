import { createSignal } from '../../utils/solidCompat'
import type { LocationData, LocationViewerModalProps } from './types'

export * from './types'
export * from './LocationBadge'
export * from './LocationViewerModal'

/**
 * 方便任何视图开箱即用管理 LocationViewer 弹窗状态的 Hook
 */
export function useLocationViewer() {
  const [open, setOpen] = createSignal(false)
  const [currentLocation, setCurrentLocation] = createSignal<LocationData | null>(null)
  const [title, setTitle] = createSignal<string | undefined>(undefined)

  const openLocation = (loc: LocationData, modalTitle?: string) => {
    setCurrentLocation(loc)
    setTitle(modalTitle)
    setOpen(true)
  }

  const closeLocation = () => {
    setOpen(false)
  }

  const modalProps = (): LocationViewerModalProps => ({
    open: open(),
    onClose: closeLocation,
    location: currentLocation(),
    title: title(),
  })

  return {
    open,
    currentLocation,
    openLocation,
    closeLocation,
    modalProps,
  }
}
