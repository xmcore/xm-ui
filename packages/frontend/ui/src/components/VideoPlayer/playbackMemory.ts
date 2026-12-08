/**
 * 播放进度记忆（localStorage · 全生态 VideoPlayer 复用）
 */
const PREFIX = 'xm-playback-memory:';
const MIN_RESUME_SEC = 8;
const FINISH_RATIO = 0.92;

export interface PlaybackMemoryRecord {
  t: number;
  d: number;
  at: number;
}

export function loadPlaybackMemory(key: string): number | null {
  if (!key || typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const rec = JSON.parse(raw) as PlaybackMemoryRecord;
    if (!rec || typeof rec.t !== 'number' || rec.t < MIN_RESUME_SEC) return null;
    if (typeof rec.d === 'number' && rec.d > 0 && rec.t / rec.d >= FINISH_RATIO) {
      localStorage.removeItem(PREFIX + key);
      return null;
    }
    return rec.t;
  } catch {
    return null;
  }
}

export function savePlaybackMemory(key: string, currentTime: number, duration: number) {
  if (!key || typeof localStorage === 'undefined') return;
  if (currentTime < MIN_RESUME_SEC || duration <= 0) return;
  if (currentTime / duration >= FINISH_RATIO) {
    try {
      localStorage.removeItem(PREFIX + key);
    } catch {}
    return;
  }
  try {
    const rec: PlaybackMemoryRecord = { t: currentTime, d: duration, at: Date.now() };
    localStorage.setItem(PREFIX + key, JSON.stringify(rec));
  } catch {}
}

export function pickResumeSeconds(key: string | undefined, resumeAtSeconds?: number): number {
  const local = key ? loadPlaybackMemory(key) : null;
  const cloud = typeof resumeAtSeconds === 'number' && resumeAtSeconds >= MIN_RESUME_SEC ? resumeAtSeconds : 0;
  const picked = Math.max(local ?? 0, cloud);
  return picked >= MIN_RESUME_SEC ? picked : -1;
}
