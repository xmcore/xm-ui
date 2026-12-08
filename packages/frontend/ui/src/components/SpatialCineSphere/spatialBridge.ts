/**
 * SpatialCineSphere — 桌面空间叠加层 IPC 桥接器
 * 严格遵循单文件 ≤ 300 行规范
 */
import type { SpatialHitBoxPayload } from './types'

let lastReportTimer: ReturnType<typeof setTimeout> | null = null
let pendingHitboxes: SpatialHitBoxPayload[] | null = null

/**
 * 探测当前环境是否支持 Tauri IPC
 */
export function isTauriEnvironment(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

/**
 * 批量上报 3D 空间热区至 Rust 端（内置 45ms 防抖节流）
 */
export function cancelPendingSpatialSync(): void {
  if (lastReportTimer) {
    clearTimeout(lastReportTimer)
    lastReportTimer = null
  }
  pendingHitboxes = null
}

export function syncSpatialHitBoxesToRust(hitboxes: SpatialHitBoxPayload[]): void {
  pendingHitboxes = hitboxes

  if (lastReportTimer) return

  lastReportTimer = setTimeout(async () => {
    lastReportTimer = null
    const boxesToSend = pendingHitboxes
    pendingHitboxes = null

    if (!boxesToSend || !isTauriEnvironment()) return

    try {
      const { invoke } = await import('@tauri-apps/api/core')
      await invoke('update_spatial_hitboxes', {
        hitboxesJson: JSON.stringify(boxesToSend),
      })
    } catch (err) {
      // 降级日志
      console.debug('[SpatialBridge] update_spatial_hitboxes call ignored:', err)
    }
  }, 45)
}

/**
 * 切换桌面叠加层是否强制进入独占交互模式（如全息影院播放时、详情页展开时）
 */
export async function setSpatialInteractive(interactive: boolean): Promise<void> {
  if (!isTauriEnvironment()) return
  try {
    const { invoke } = await import('@tauri-apps/api/core')
    await invoke('set_spatial_overlay_interactive', { interactive })
  } catch (err) {
    console.debug('[SpatialBridge] set_spatial_overlay_interactive ignored:', err)
  }
}

/**
 * 显隐桌面透明空间叠加层窗口
 */
export async function toggleDesktopSpatialOverlay(show: boolean, route?: string): Promise<void> {
  if (!isTauriEnvironment()) return
  try {
    const { invoke } = await import('@tauri-apps/api/core')
    if (show) {
      await invoke('show_spatial_overlay_cmd', { route })
    } else {
      await invoke('hide_spatial_overlay_cmd')
    }
  } catch (err) {
    console.debug('[SpatialBridge] toggleDesktopSpatialOverlay ignored:', err)
  }
}
