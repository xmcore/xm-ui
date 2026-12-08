/**
 * playbackVisualBudget — 播放期视觉刷新统一节拍（默认 15fps）
 * 合并多条 requestAnimationFrame 环路，降低 WebView 主线程调度压力。
 */

export type PlaybackVisualTickHandler = (now: number) => void;

const handlers = new Set<PlaybackVisualTickHandler>();
let rafId = 0;
let lastEmit = 0;
let boostActive = false;

const TICK_MS = 1000 / 15;

function stopPump() {
  if (rafId !== 0) {
    cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function pump(now: number) {
  rafId = requestAnimationFrame(pump);
  if (typeof document !== 'undefined' && document.hidden) return;
  if (now - lastEmit < TICK_MS) return;
  lastEmit = now;
  for (const fn of handlers) {
    try {
      fn(now);
    } catch {
      /* 单个订阅方失败不拖垮整棵订阅链 */
    }
  }
}

function ensurePump() {
  if (rafId === 0 && typeof requestAnimationFrame !== 'undefined') {
    lastEmit = 0;
    rafId = requestAnimationFrame(pump);
  }
}

/** 播放态拉高泵优先级（无订阅方时仍保持节拍就绪，由 xm-music 在 isPlaying 时调用） */
export function setPlaybackVisualBudgetBoost(active: boolean) {
  boostActive = active;
  if (active) ensurePump();
  else if (!handlers.size) stopPump();
}

export function subscribePlaybackVisualTick(handler: PlaybackVisualTickHandler): () => void {
  handlers.add(handler);
  ensurePump();
  return () => {
    handlers.delete(handler);
    if (!handlers.size && !boostActive) stopPump();
  };
}
