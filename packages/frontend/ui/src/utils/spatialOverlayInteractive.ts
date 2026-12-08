/**
 * spatial-desktop-overlay 窗口：非热区默认穿透到桌面，弹出菜单须短时切换为全窗可点。
 * 与 @xm/pet-drag OverlayInteraction.setOverlayMenuActive / XmContextMenu 同一 IPC。
 */

export function isSpatialOverlayWindow(): boolean {
  if (typeof window === 'undefined') return false
  const w = window as Window & {
    __XM_DESKTOP_PET_OVERLAY__?: boolean
    __XM_PET_MODE__?: string
    __TAURI_INTERNALS__?: { metadata?: { currentWindow?: { label?: string } } }
  }
  const label = w.__TAURI_INTERNALS__?.metadata?.currentWindow?.label
  if (label === 'spatial-desktop-overlay') return true
  if (w.__XM_DESKTOP_PET_OVERLAY__) return true
  const path = window.location.pathname.replace(/\/$/, '')
  return path.includes('desktop-overlay') || Boolean(w.__XM_PET_MODE__)
}

export function setSpatialOverlayInteractive(interactive: boolean): void {
  if (!isSpatialOverlayWindow()) return
  if (typeof window === 'undefined' || !(window as Window & { __TAURI_INTERNALS__?: unknown }).__TAURI_INTERNALS__) {
    return
  }
  void import('@tauri-apps/api/core')
    .then(({ invoke }) => invoke('set_spatial_overlay_interactive', { interactive }))
    .catch(() => {})
}