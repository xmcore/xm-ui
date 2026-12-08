/**
 * particlePhysics.ts — 音乐粒子通用物理力场与碰撞动力学引擎
 * 沉淀公共 UI 库通用能力：唱片边界碰撞阻挡、法线反射切线阻尼、鼠标引力/斥力风暴与生命周期步进。
 * 严格遵照 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线。
 */
import { BaseParticle, EngineContext } from '../types';

export interface MouseInteractionState {
  mHover: boolean;
  mx: number;
  my: number;
  mSpeedX: number;
  mSpeedY: number;
  isDown: boolean;
}

/**
 * 提取当前画布帧的鼠标交互状态
 */
export function getMouseInteraction(ctx: EngineContext): MouseInteractionState {
  const m = ctx.mouse;
  const mHover = Boolean(m && m.isHover);
  return {
    mHover,
    mx: m ? m.x : 0,
    my: m ? m.y : 0,
    mSpeedX: m ? (m.x - m.lastX) : 0,
    mSpeedY: m ? (m.y - m.lastY) : 0,
    isDown: Boolean(m && m.isDown),
  };
}

/**
 * 通用鼠标交互排斥/吹拂动力学
 */
export function applyMouseRepulsion(
  p: BaseParticle,
  mouse: MouseInteractionState,
  scale: number,
  options?: {
    radius?: number;
    power?: number;
    speedInfluence?: number;
    rotate?: boolean;
  }
): boolean {
  if (!mouse.mHover) return false;

  const dx = p.x - mouse.mx;
  const dy = p.y - mouse.my;
  const dist = Math.hypot(dx, dy);
  const forceRadius = options?.radius ?? Math.max(90, 85 * scale);

  if (dist < forceRadius && dist > 0) {
    const proximity = 1 - dist / forceRadius;
    const basePower = options?.power ?? (mouse.isDown ? 7.5 : 4.5);
    const repelPower = proximity * basePower * Math.min(2.5, scale);
    const speedFactor = options?.speedInfluence ?? 0.2;

    p.vx += (dx / dist) * repelPower + mouse.mSpeedX * speedFactor * proximity;
    p.vy += (dy / dist) * repelPower + mouse.mSpeedY * speedFactor * proximity;

    if (options?.rotate) {
      p.rotation = (p.rotation || 0) + (dx > 0 ? 0.05 : -0.05) * proximity;
    }
    return true;
  }
  return false;
}

/**
 * 黑胶唱片圆形物理边界阻挡碰撞、法线反弹、风速与鼓点向心拉力场
 */
export function applyDiscBoundaryConstraints(
  p: BaseParticle,
  ctx: EngineContext,
  scale: number,
  beat: number,
  bounceFriction = 0.45,
  pullStrengthFactor = 1.0
): void {
  const dx = p.x - ctx.cx;
  const dy = p.y - ctx.cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  const boundaryRadius = ctx.discRadius - 1.0;
  if (dist < boundaryRadius && boundaryRadius > 0) {
    const normalX = dx / (dist || 0.001);
    const normalY = dy / (dist || 0.001);

    p.x = ctx.cx + boundaryRadius * normalX;
    p.y = ctx.cy + boundaryRadius * normalY;

    const dotNormal = p.vx * normalX + p.vy * normalY;
    const tangentX = -normalY;
    const tangentY = normalX;
    const dotTangent = p.vx * tangentX + p.vy * tangentY;

    p.vx = (p.vx - 2.0 * dotNormal * normalX) * bounceFriction + tangentX * dotTangent * 0.9;
    p.vy = (p.vy - 2.0 * dotNormal * normalY) * bounceFriction + tangentY * dotTangent * 0.9;
  }

  if (ctx.windSpeed && ctx.windSpeed > 0) {
    p.vx += ctx.windSpeed * 0.008 * scale;
  }

  if (beat > 1.15 && dist > boundaryRadius && dist > 0) {
    const pullStrength = 0.04 * (beat - 1.0) * scale * pullStrengthFactor;
    p.vx -= (dx / dist) * pullStrength;
    p.vy -= (dy / dist) * pullStrength;
  }
}

/**
 * 粒子位移步进与生命周期衰减
 * @returns true 表示粒子仍然存活；false 表示生命周期归零应被回收
 */
export function stepParticle(p: BaseParticle): boolean {
  p.x += p.vx;
  p.y += p.vy;
  p.life -= p.decay;
  return p.life > 0;
}
