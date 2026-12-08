/**
 * 流光画卷 - 观星阳台跨产品状态广播器 (PlatformBridge)
 * 向桌面生态 (%TEMP%/xm-core/cosmic-platform.json) 发布当前观景阳台的物理坐标与活跃状态
 */
import { PlatformAnchor } from './types';

export interface CosmicPlatformPayload {
  active: boolean;
  planetType: string;
  anchor?: PlatformAnchor | null;
}

let lastActive = false;
let lastPlanetType = '';
let lastSyncTime = 0;

export async function broadcastCosmicPlatformStatus(
  active: boolean,
  planetType: string,
  anchor?: PlatformAnchor | null
): Promise<void> {
  const now = Date.now();
  // 节流，避免高频重复写入，但状态变化必须立即发布
  if (
    lastActive === active &&
    lastPlanetType === planetType &&
    now - lastSyncTime < 3000
  ) {
    return;
  }

  lastActive = active;
  lastPlanetType = planetType;
  lastSyncTime = now;

  try {
    const { invoke } = await import('@tauri-apps/api/core');
    await invoke('sync_cosmic_platform', {
      active,
      planetType: planetType || 'earth',
      anchor: anchor || null,
    });
  } catch (_e) {
    // 纯网页/开发环境降级：写入 localStorage 供同源测试
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(
          '__XM_COSMIC_PLATFORM__',
          JSON.stringify({
            active,
            planetType,
            anchor,
            timestamp: now,
          })
        );
      }
    } catch {}
  }
}
