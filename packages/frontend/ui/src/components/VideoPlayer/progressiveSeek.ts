import { normalizeMediaUrl } from '../../utils/resolveSnsVideo';

/** 去掉边下边播缓存戳，判断是否同一媒体 */
export function mediaKey(url: string) {
  return normalizeMediaUrl(url || '').replace(/([?&])r=\d+/g, '').replace(/[?&]$/, '');
}

export function bustCacheUrl(url: string) {
  const base = mediaKey(url);
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}r=${Date.now()}`;
}

/** 将 currentTime 恢复到拖动目标；目标区未就绪时保留 pending */
export function applyPendingSeek(el: HTMLVideoElement, pendingSeekSec: number): boolean {
  if (pendingSeekSec < 0) return false;
  try {
    if (Number.isFinite(el.duration) && el.duration > 0) {
      el.currentTime = Math.min(pendingSeekSec, Math.max(0, el.duration - 0.25));
    } else {
      el.currentTime = pendingSeekSec;
    }
    return Math.abs(el.currentTime - pendingSeekSec) < 1.5;
  } catch {
    return false;
  }
}
