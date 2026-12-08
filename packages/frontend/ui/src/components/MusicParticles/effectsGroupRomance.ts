/**
 * effectsGroupRomance.ts — 高奢浪漫情感共鸣 2D 粒子特效组
 * 包含：怦然心动爱心、梦幻琉璃泡泡 (彩虹薄膜干涉折射、摇曳升腾与破裂星屑)。
 * 单文件严格死锁在 300 行内。
 */
import { EngineContext } from './types';
import { getMouseInteraction, applyMouseRepulsion, stepParticle, rgba, drawHeartPath } from './core';

// 1. 怦然心动爱心 (笛卡尔生理心跳脉冲与粉晶爱心)
export function tickLoveHeartbeat(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const colors = ['#f43f5e', '#ec4899', '#fb7185', '#fda4af', '#ffffff', '#fbbf24', '#ff85a2'];

  const maxHearts = 28;
  if (ctx.particles.filter(p => !p.isChild).length < maxHearts && Math.random() < 0.75) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (0.85 + Math.random() * 0.35);
    const color = colors[Math.floor(Math.random() * colors.length)];
    const burstSpeed = (1.5 + Math.random() * 3.0) * scale * beat;

    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: Math.cos(theta) * burstSpeed * 0.4 + (Math.random() - 0.5) * 1.5 * scale,
      vy: Math.sin(theta) * burstSpeed * 0.4 - (1.2 + Math.random() * 2.5) * scale * beat,
      radius: (3.5 + Math.random() * 4.5) * scale,
      color,
      life: 1.0,
      decay: 0.007 + Math.random() * 0.008,
      rotation: (Math.random() - 0.5) * 0.6,
      vRot: (Math.random() - 0.5) * 0.04,
      phase: Math.random() * Math.PI * 2,
      history: []
    });
  }

  if (beat > 1.25 && ctx.particles.length < 38 && Math.random() < 0.6) {
    const angle = Math.random() * Math.PI * 2;
    const dist = ctx.discRadius * (1.0 + Math.random() * 0.3);
    ctx.particles.push({
      x: ctx.cx + dist * Math.cos(angle),
      y: ctx.cy + dist * Math.sin(angle),
      vx: Math.cos(angle) * (2.0 + Math.random() * 3.5) * scale,
      vy: Math.sin(angle) * (2.0 + Math.random() * 3.5) * scale,
      radius: (1.5 + Math.random() * 2.0) * scale,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 0.8,
      decay: 0.03,
      history: []
    });
  }

  const mouse = getMouseInteraction(ctx);

  ctx.ctx.save();
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const p = ctx.particles[i];
    p.phase = (p.phase || 0) + 0.08 * (0.8 + beat * 0.4);
    p.rotation = (p.rotation || 0) + (p.vRot || 0.015);
    p.vx += Math.sin(p.phase) * 0.08 * scale;

    // 🖱️ 鼠标吹拂推开与爱心灵动翻转
    applyMouseRepulsion(p, mouse, scale, { rotate: true });

    if (!stepParticle(p)) {
      ctx.particles.splice(i, 1);
      continue;
    }

    const heartPulse = 1.0 + Math.pow(Math.max(0, Math.sin(p.phase * 2.5)), 4) * 0.45 * beat;
    const hr = p.radius * heartPulse;
    const rgb = ctx.hexToRgb(p.color);

    ctx.ctx.save();
    ctx.ctx.translate(p.x, p.y);
    ctx.ctx.rotate(p.rotation);

    // 1. 柔和外延发光霓虹层 (替代高损耗 Canvas shadowBlur 软件模糊)
    ctx.ctx.beginPath();
    drawHeartPath(ctx.ctx, hr, 1.25);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.22 * Math.min(1.5, beat));
    ctx.ctx.fill();

    // 2. 核心粉晶主体层
    ctx.ctx.beginPath();
    drawHeartPath(ctx.ctx, hr, 1.0);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.88);
    ctx.ctx.fill();

    ctx.ctx.beginPath();
    ctx.ctx.arc(-hr * 0.35, -hr * 0.35, hr * 0.22, 0, Math.PI * 2);
    ctx.ctx.fillStyle = rgba('255, 255, 255', p.life * 0.95);
    ctx.ctx.fill();

    ctx.ctx.restore();
  }
  ctx.ctx.restore();
}

// 2. 梦幻琉璃泡泡 (彩虹薄膜干涉折射、摇曳升腾与破裂星屑)
export function tickDreamyBubbles(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const maxBubbles = 32;

  // 生成向上升腾的琉璃肥皂泡泡
  if (ctx.particles.filter(p => !p.isChild).length < maxBubbles && Math.random() < 0.65) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (0.8 + Math.random() * 0.4);
    const color = ctx.getMultiColor(Math.floor(Math.random() * 4));

    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: (Math.random() - 0.5) * 1.2 * scale,
      vy: (-0.8 - Math.random() * 1.8) * scale * beat,
      radius: (5.0 + Math.random() * 8.5) * scale,
      color,
      life: 1.0,
      decay: 0.005 + Math.random() * 0.006,
      phase: Math.random() * Math.PI * 2,
      history: []
    });
  }

  const mouse = getMouseInteraction(ctx);

  ctx.ctx.save();
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const p = ctx.particles[i];
    p.phase = (p.phase || 0) + 0.04;
    p.vx += Math.sin(p.phase) * 0.08 * scale;

    // 鼠标吹拂推开或戳破
    applyMouseRepulsion(p, mouse, scale, { radius: (p.radius + 40) * scale, power: 4.0 });

    if (!stepParticle(p)) {
      if (!p.isChild && Math.random() < 0.8) {
        for (let k = 0; k < 5; k++) {
          const popAngle = (k / 5) * Math.PI * 2;
          ctx.particles.push({
            x: p.x,
            y: p.y,
            vx: Math.cos(popAngle) * (1.5 + Math.random() * 2.5) * scale,
            vy: Math.sin(popAngle) * (1.5 + Math.random() * 2.5) * scale,
            radius: (1.0 + Math.random() * 1.2) * scale,
            color: p.color,
            life: 0.6,
            decay: 0.035,
            isChild: true,
            history: []
          });
        }
      }
      ctx.particles.splice(i, 1);
      continue;
    }

    // 绘制破裂小水珠子微粒
    if (p.isChild) {
      ctx.ctx.beginPath();
      ctx.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.ctx.fillStyle = rgba(ctx.hexToRgb(p.color), p.life * 0.9);
      ctx.ctx.fill();
      continue;
    }

    // 绘制梦幻琉璃泡泡主体 (带薄膜彩虹干涉光晕与双月牙高光)
    const br = p.radius * (1.0 + Math.sin(p.phase * 2) * 0.08 * (beat - 1.0));
    const rgb = ctx.hexToRgb(p.color);

    ctx.ctx.save();
    ctx.ctx.translate(p.x, p.y);

    // 1. 柔和半透内部折射
    ctx.ctx.beginPath();
    ctx.ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.12);
    ctx.ctx.fill();

    // 2. 彩虹霓虹外圈折射边缘 (外层微晕 + 核心环，免除高开销 shadowBlur)
    ctx.ctx.beginPath();
    ctx.ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.ctx.strokeStyle = rgba(rgb, p.life * 0.28);
    ctx.ctx.lineWidth = 2.8 * scale;
    ctx.ctx.stroke();

    ctx.ctx.beginPath();
    ctx.ctx.arc(0, 0, br, 0, Math.PI * 2);
    ctx.ctx.strokeStyle = rgba(rgb, p.life * 0.85);
    ctx.ctx.lineWidth = 1.4 * scale;
    ctx.ctx.stroke();

    // 3. 左上角晶莹月牙高光弧
    ctx.ctx.beginPath();
    ctx.ctx.arc(-br * 0.32, -br * 0.32, br * 0.5, -Math.PI * 0.8, -Math.PI * 0.1);
    ctx.ctx.strokeStyle = rgba('255, 255, 255', p.life * 0.85);
    ctx.ctx.lineWidth = 1.5 * scale;
    ctx.ctx.stroke();

    // 4. 右下角微光次高光点
    ctx.ctx.beginPath();
    ctx.ctx.arc(br * 0.45, br * 0.45, br * 0.18, 0, Math.PI * 2);
    ctx.ctx.fillStyle = rgba('255, 255, 255', p.life * 0.65);
    ctx.ctx.fill();

    ctx.ctx.restore();
  }
  ctx.ctx.restore();
}
