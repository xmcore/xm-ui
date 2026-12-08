import { BaseParticle, EngineContext } from '../types';
import { emitParticleCollision } from '../particlePhysicsBus';
import { hexToRgb } from './particlesHelpers';
import { isTrueMobile } from '@xmcore/utils';
import { getMouseInteraction, applyMouseRepulsion, drawGlowCircle, rgba } from '../core';

export const MAX_PARTICLES = 120;
export const MAX_PARTICLES_MOBILE = 45;

export function updateAndDrawParticles(
  engineCtx: EngineContext,
  ctx: CanvasRenderingContext2D,
  customUpdater?: (p: BaseParticle) => void
) {
  const list = engineCtx.particles;
  const isMob = typeof window !== 'undefined' && (isTrueMobile() || (window.innerWidth && window.innerWidth <= 768));
  const maxLimit = isMob ? MAX_PARTICLES_MOBILE : MAX_PARTICLES;

  // 🛡️ 强制锁死最大粒子数量上限，超出时自动淘汰最旧粒子，从物理底层彻底消除雪崩膨胀！
  if (list.length > maxLimit) {
    list.splice(0, list.length - maxLimit);
  }

  const mouse = getMouseInteraction(engineCtx);
  const maxHistory = isMob ? 3 : 6;

  for (let i = list.length - 1; i >= 0; i--) {
    const p = list[i];
    p.history.push({ x: p.x, y: p.y });
    if (p.history.length > maxHistory) p.history.shift();

    // 🖱️ 纯物理风场力学：自适应黑胶比例的大范围气流避让与动量传递
    const scale = Math.max(0.6, engineCtx.discRadius / 50.0);
    applyMouseRepulsion(p, mouse, scale, { power: mouse.isDown ? 7.5 : 4.2, speedInfluence: 0.25 });

    customUpdater?.(p);

    p.x += p.vx;
    p.y += p.vy;
    p.life -= p.decay;

    // 🌊 水面微波能量吸收：当粒子向上穿过唱片上方边缘飞向进度条时触发
    if (p.vy < -0.6 && p.y < engineCtx.cy - engineCtx.discRadius * 0.70 && p.life > 0.25) {
      emitParticleCollision(p.x, p.y, p.vy, p.radius, p.color);
    }

    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }

    const distCenter = Math.hypot(p.x - engineCtx.cx, p.y - engineCtx.cy);
    const maxR = Math.min(engineCtx.width, engineCtx.height) / 2;
    const fStart = maxR * 0.94;
    const edge = distCenter > fStart ? Math.max(0, 1 - (distCenter - fStart) / (maxR - fStart)) : 1.0;

    // 🌟 物理四边界极窄边缘平滑过渡：
    // 允许粒子在整个画幅内广阔飞舞，仅在距离 Canvas 物理极限边缘 12px 范围内平滑隐入虚空
    const padX = Math.min(12, engineCtx.width * 0.04);
    const padY = Math.min(12, engineCtx.height * 0.04);
    let edgeFactor = 1.0;
    if (p.x < padX) edgeFactor = Math.min(edgeFactor, Math.max(0, p.x / padX));
    if (p.x > engineCtx.width - padX) edgeFactor = Math.min(edgeFactor, Math.max(0, (engineCtx.width - p.x) / padX));
    if (p.y < padY) edgeFactor = Math.min(edgeFactor, Math.max(0, p.y / padY));
    if (p.y > engineCtx.height - padY) edgeFactor = Math.min(edgeFactor, Math.max(0, (engineCtx.height - p.y) / padY));

    const effectiveLife = p.life * edge * edgeFactor;

    if (p.history.length > 1 && effectiveLife > 0.01) {
      ctx.beginPath();
      ctx.moveTo(p.history[0].x, p.history[0].y);
      for (let j = 1; j < p.history.length; j++) ctx.lineTo(p.history[j].x, p.history[j].y);
      ctx.strokeStyle = rgba(hexToRgb(p.color), effectiveLife * 0.18);
      ctx.lineWidth = p.radius * 0.8;
      ctx.stroke();
    }

    if (effectiveLife > 0.01) {
      const rgb = hexToRgb(p.color);
      drawGlowCircle(ctx, p.x, p.y, p.radius, rgb, effectiveLife, { haloRatio: 1.8 });
    }
  }
}
