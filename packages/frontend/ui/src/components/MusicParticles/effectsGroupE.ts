/**
 * effectsGroupE.ts — 高奢全新 2D 唱片爆裂粒子特效组 E (1/2)
 * 包含：超时空曲速跃迁、深海幻光水母、黄金枫叶落羽、落樱绯雨、量子核聚变裂变。
 * 单文件严格死锁在 300 行内。
 */
import { EngineContext } from './types';
import { getMouseInteraction, applyMouseRepulsion, stepParticle, rgba, drawGlowArc } from './core';

// 21. hyper_warp: 超时空曲速跃迁 (科幻曲速引擎向外拉伸超长流光射线)
export function tickHyperWarp(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(4 + Math.random() * 6 * beat);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spawnR = ctx.discRadius * (0.95 + Math.random() * 0.1);
    const speed = (5.0 + Math.random() * 8.0) * beat * scale;
    ctx.particles.push({
      x: ctx.cx + spawnR * Math.cos(angle), y: ctx.cy + spawnR * Math.sin(angle),
      vx: speed * Math.cos(angle), vy: speed * Math.sin(angle),
      radius: (1.5 + Math.random() * 2.5) * scale,
      color: ctx.getMultiColor(i), life: 1.0, decay: 0.02 + Math.random() * 0.02, history: []
    });
  }

  // 绘制中心能量聚光环 (外晕 + 主环，免除高开销 shadowBlur)
  const ringR = ctx.discRadius * (1.02 + Math.sin(ctx.customFrameCount * 0.1) * 0.05 * beat);
  const warpRgb = ctx.hexToRgb(ctx.themeColor);
  drawGlowArc(ctx.ctx, ctx.cx, ctx.cy, ringR, 0, Math.PI * 2, warpRgb, 0.65 * beat, 2.2 * scale, 2.3);

  ctx.updateAndDrawParticles((p) => {
    p.vx *= 1.03; // 持续超光速加速
    p.vy *= 1.03;
  });
}

// 22. deepsea_jellyfish: 深海幻光水母 (发光水母伴随正弦呼吸群聚游弋)
export function tickDeepseaJellyfish(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const maxJellyfish = 12;

  if (ctx.particles.length < maxJellyfish && Math.random() < 0.25) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (1.1 + Math.random() * 0.5);
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: (-Math.sin(theta) * 0.6 + (Math.random() - 0.5) * 0.4) * scale,
      vy: (Math.cos(theta) * 0.6 + (Math.random() - 0.5) * 0.4) * scale,
      radius: (6.0 + Math.random() * 6.0) * scale,
      color: ctx.getMultiColor(Math.floor(Math.random() * 3)),
      life: 1.0,
      decay: 0.003 + Math.random() * 0.004,
      phase: Math.random() * Math.PI * 2,
      rotation: theta,
      history: []
    });
  }

  const mouse = getMouseInteraction(ctx);

  // 自定义绘制生物荧光水母穹顶与半透明触须
  ctx.ctx.save();
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const p = ctx.particles[i];
    p.phase = (p.phase || 0) + 0.05 * beat;
    const pulse = 1.0 + Math.sin(p.phase) * 0.35 * beat;

    applyMouseRepulsion(p, mouse, scale);
    p.x += p.vx * pulse;
    p.y += p.vy * pulse;
    p.life -= p.decay;

    if (p.life <= 0) {
      ctx.particles.splice(i, 1);
      continue;
    }

    const rgb = ctx.hexToRgb(p.color);
    ctx.ctx.save();
    ctx.ctx.translate(p.x, p.y);
    ctx.ctx.rotate((p.rotation || 0) + Math.PI / 2);
    
    // 水母半圆伞盖 (外晕 + 主体)
    ctx.ctx.beginPath();
    ctx.ctx.arc(0, 0, p.radius * pulse * 1.15, Math.PI, 0, false);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.18);
    ctx.ctx.fill();

    ctx.ctx.beginPath();
    ctx.ctx.arc(0, 0, p.radius * pulse, Math.PI, 0, false);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.55);
    ctx.ctx.fill();

    // 漂浮触手
    for (let t = -2; t <= 2; t++) {
      ctx.ctx.beginPath();
      ctx.ctx.moveTo(t * (p.radius * 0.35), 0);
      const wave = Math.sin(p.phase + t) * (p.radius * 0.6);
      ctx.ctx.quadraticCurveTo(t * (p.radius * 0.35) + wave, p.radius * 1.2, t * (p.radius * 0.35) - wave, p.radius * 2.2);
      ctx.ctx.strokeStyle = rgba(rgb, p.life * 0.3);
      ctx.ctx.lineWidth = 1.2;
      ctx.ctx.stroke();
    }
    ctx.ctx.restore();
  }
  ctx.ctx.restore();
}

// 23. golden_autumn: 黄金枫叶落羽 (金黄与枫红双色叶片螺旋飘落与翻滚)
export function tickGoldenAutumn(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(1 + Math.random() * 2.5);

  for (let i = 0; i < count; i++) {
    const spawnX = ctx.cx - ctx.discRadius * 1.5 + Math.random() * ctx.discRadius * 3.0;
    const spawnY = ctx.cy - ctx.discRadius * 1.4;
    const isGold = Math.random() > 0.4;
    const leafColor = isGold ? '#f59e0b' : '#ef4444';

    ctx.particles.push({
      x: spawnX, y: spawnY,
      vx: (Math.random() - 0.5) * 1.2 * scale,
      vy: (1.2 + Math.random() * 1.8) * beat * scale,
      radius: (4.5 + Math.random() * 4.0) * scale,
      color: leafColor,
      life: 1.0,
      decay: 0.006 + Math.random() * 0.008,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.08,
      phase: Math.random() * Math.PI * 2,
      history: []
    });
  }

  const mouse = getMouseInteraction(ctx);

  // 绘制枫叶几何多边形
  ctx.ctx.save();
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const p = ctx.particles[i];
    p.phase = (p.phase || 0) + 0.04;
    p.rotation = (p.rotation || 0) + (p.vRot || 0.03);
    p.vx += Math.sin(p.phase) * 0.08 * scale;
    if (ctx.windSpeed) p.vx += ctx.windSpeed * 0.012 * scale;

    applyMouseRepulsion(p, mouse, scale, { rotate: true });
    if (!stepParticle(p)) {
      ctx.particles.splice(i, 1);
      continue;
    }

    ctx.ctx.save();
    ctx.ctx.translate(p.x, p.y);
    ctx.ctx.rotate(p.rotation);
    // 核心秋叶 (外微光 + 主体)
    const rgb = ctx.hexToRgb(p.color);
    ctx.ctx.beginPath();
    ctx.ctx.ellipse(0, 0, p.radius * 1.25, p.radius * 0.7, 0, 0, Math.PI * 2);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.2);
    ctx.ctx.fill();

    ctx.ctx.beginPath();
    ctx.ctx.ellipse(0, 0, p.radius, p.radius * 0.55, 0, 0, Math.PI * 2);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.85);
    ctx.ctx.fill();
    ctx.ctx.restore();
  }
  ctx.ctx.restore();
}

// 24. cherry_blossom: 落樱绯雨 (唯美粉白樱花轻盈盘旋)
export function tickCherryBlossom(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(1 + Math.random() * 2.5);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (0.9 + Math.random() * 0.6);
    const isWhite = Math.random() > 0.6;
    const petalColor = isWhite ? '#ffffff' : '#f472b6';

    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: (-Math.sin(theta) * 0.8 + (Math.random() - 0.5) * 0.5) * scale,
      vy: (Math.cos(theta) * 0.8 + (Math.random() - 0.5) * 0.5 + 0.6) * scale,
      radius: (3.5 + Math.random() * 3.5) * scale,
      color: petalColor,
      life: 1.0,
      decay: 0.007 + Math.random() * 0.008,
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.06,
      history: []
    });
  }

  const mouse = getMouseInteraction(ctx);

  ctx.ctx.save();
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const p = ctx.particles[i];
    p.rotation = (p.rotation || 0) + (p.vRot || 0.02);
    applyMouseRepulsion(p, mouse, scale, { rotate: true });
    if (!stepParticle(p)) {
      ctx.particles.splice(i, 1);
      continue;
    }

    ctx.ctx.save();
    ctx.ctx.translate(p.x, p.y);
    ctx.ctx.rotate(p.rotation);
    const rgb = ctx.hexToRgb(p.color);
    ctx.ctx.beginPath();
    ctx.ctx.moveTo(0, -p.radius);
    ctx.ctx.quadraticCurveTo(p.radius * 0.8, -p.radius * 0.3, 0, p.radius);
    ctx.ctx.quadraticCurveTo(-p.radius * 0.8, -p.radius * 0.3, 0, -p.radius);
    ctx.ctx.fillStyle = rgba(rgb, p.life * 0.88);
    ctx.ctx.fill();
    ctx.ctx.restore();
  }
  ctx.ctx.restore();
}

// 25. quantum_fusion: 量子核聚变裂变 (电子轨道高速碰撞与高能等离子电弧爆发)
export function tickQuantumFusion(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(3 + Math.random() * 4 * beat);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (0.98 + Math.random() * 0.2);
    const speed = (2.8 + Math.random() * 5.0) * beat * scale;
    
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: speed * Math.cos(theta) - Math.sin(theta) * 2.0 * scale,
      vy: speed * Math.sin(theta) + Math.cos(theta) * 2.0 * scale,
      radius: (1.5 + Math.random() * 3.0) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.016 + Math.random() * 0.02,
      history: []
    });
  }

  // 聚变双轨道光环
  ctx.ctx.save();
  for (let k = 0; k < 2; k++) {
    ctx.ctx.beginPath();
    const rot = ctx.customFrameCount * (k === 0 ? 0.04 : -0.04) * beat;
    const rx = ctx.discRadius * (1.15 + k * 0.2);
    const ry = ctx.discRadius * (0.65 + k * 0.15);
    ctx.ctx.ellipse(ctx.cx, ctx.cy, rx, ry, rot, 0, Math.PI * 2);
    const ringColor = ctx.getMultiColor(k);
    ctx.ctx.strokeStyle = rgba(ctx.hexToRgb(ringColor), 0.45 * beat);
    ctx.ctx.lineWidth = 2.0 * scale;
    ctx.ctx.stroke();
  }
  ctx.ctx.restore();

  ctx.updateAndDrawParticles((p) => {
    p.vx *= 0.98;
    p.vy *= 0.98;
  });
}
