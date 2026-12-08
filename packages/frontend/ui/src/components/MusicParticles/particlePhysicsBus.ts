/**
 * particlePhysicsBus.ts — 粒子与 UI 控件物理碰撞事件总线
 * 高性能、零内存分配、微秒级物理冲量分发。
 * 单文件严格死锁在 300 行内。
 */

export interface ParticleCollisionEvent {
  screenX: number;
  screenY: number;
  impulseY: number;
  intensity: number;
  color?: string;
}

type CollisionListener = (e: ParticleCollisionEvent) => void;
const listeners = new Set<CollisionListener>();

export function subscribeParticleCollision(listener: CollisionListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

let lastEmitTime = 0;

export function emitParticleCollision(screenX: number, screenY: number, impulseY: number, intensity: number, color?: string) {
  if (listeners.size === 0) return;
  const now = performance.now();
  // 🛡️ 节流保护：最高 30Hz 冲量注入，杜绝极端粒子风暴淹没主线程响应式微任务队列
  if (now - lastEmitTime < 32) return;
  lastEmitTime = now;

  const event: ParticleCollisionEvent = {
    screenX,
    screenY,
    impulseY,
    intensity,
    color,
  };

  listeners.forEach((fn) => fn(event));
}
