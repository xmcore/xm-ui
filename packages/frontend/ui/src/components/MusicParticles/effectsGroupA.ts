import { EngineContext } from './types';
import { applyDiscBoundaryConstraints } from './core';

// 1. orbit: 黑胶星环 (高密度双层环绕对流星环)
export function tickOrbit(ctx: EngineContext, beat: number) {
  const scale = Math.max(0.45, ctx.discRadius / 60.0);
  const spawnCount = Math.floor(1 + Math.random() * 3 * beat);

  for (let i = 0; i < spawnCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const offsetR = ctx.discRadius * (0.95 + Math.random() * 0.25);
    const px = ctx.cx + offsetR * Math.cos(theta);
    const py = ctx.cy + offsetR * Math.sin(theta);
    
    const speed = (0.4 + Math.random() * 0.9) * beat * scale;
    const isClockwise = Math.random() > 0.3;
    const dir = isClockwise ? 1 : -0.7;

    const vx = speed * Math.cos(theta) - Math.sin(theta) * (0.8 + Math.random() * 1.2) * dir * scale;
    const vy = speed * Math.sin(theta) + Math.cos(theta) * (0.8 + Math.random() * 1.2) * dir * scale;

    ctx.particles.push({
      x: px, y: py, vx, vy,
      radius: (1.5 + Math.random() * 2.8) * beat * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.008 + Math.random() * 0.012,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    const dx = ctx.cx - p.x;
    const dy = ctx.cy - p.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 0) {
      const pull = (0.025 * scale) / (d * 0.004 + 1);
      p.vx += (dx / d) * pull;
      p.vy += (dy / d) * pull;
    }
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 2. fountain: 音律喷泉 (强劲双向高空抛射弧线)
export function tickFountain(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(2 + Math.random() * 3 * beat);

  for (let i = 0; i < count; i++) {
    const leftSide = Math.random() < 0.5;
    const angle = leftSide 
      ? -Math.PI * 0.42 - Math.random() * Math.PI * 0.18 
      : -Math.PI * 0.58 + Math.random() * Math.PI * 0.18;
    
    const px = ctx.cx + (leftSide ? -ctx.discRadius * (0.6 + Math.random() * 0.35) : ctx.discRadius * (0.6 + Math.random() * 0.35));
    const py = ctx.cy + ctx.discRadius * (0.2 + Math.random() * 0.3);
    
    const speed = (3.2 + Math.random() * 3.8) * beat * scale;
    ctx.particles.push({
      x: px, y: py,
      vx: speed * Math.cos(angle) + (Math.random() - 0.5) * 0.8,
      vy: speed * Math.sin(angle),
      radius: (2.0 + Math.random() * 3.2) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.012 + Math.random() * 0.015,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    p.vy += 0.085 * scale; // 逼真重力加速度
    p.vx *= 0.99;
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 3. aurora: 极光流光 (高维多色正弦波动幕帘)
export function tickAurora(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const spawnCount = Math.floor(2 + Math.random() * 2);

  for (let i = 0; i < spawnCount; i++) {
    const angle = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
    const px = ctx.cx + (ctx.discRadius * 0.9) * Math.cos(angle);
    const py = ctx.cy + (ctx.discRadius * 0.9) * Math.sin(angle);
    
    ctx.particles.push({
      x: px, y: py,
      vx: (Math.random() - 0.5) * 0.8 * scale,
      vy: (-1.0 - Math.random() * 1.8) * beat * scale,
      radius: (2.5 + Math.random() * 4.5) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.007 + Math.random() * 0.01,
      phase: Math.random() * Math.PI * 2,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    p.phase = (p.phase || 0) + 0.055;
    p.vx += Math.sin(p.phase) * 0.12 * scale;
    p.vy *= 0.985;
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 4. explode: 超新星爆破 (全景向外喷射光芒)
export function tickExplode(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  if (beat > 1.15 || Math.random() < 0.35) {
    const burstCount = Math.floor((12 + Math.random() * 18) * Math.min(1.6, beat));
    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2.5 + Math.random() * 5.5) * beat * scale;
      ctx.particles.push({
        x: ctx.cx + ctx.discRadius * Math.cos(angle),
        y: ctx.cy + ctx.discRadius * Math.sin(angle),
        vx: speed * Math.cos(angle),
        vy: speed * Math.sin(angle),
        radius: (1.5 + Math.random() * 3.5) * scale,
        color: ctx.getMultiColor(i),
        life: 1.0,
        decay: 0.016 + Math.random() * 0.02,
        history: []
      });
    }
  }

  ctx.updateAndDrawParticles((p) => {
    p.vx *= 0.97;
    p.vy *= 0.97;
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 5. meteor: 飞梭流星雨 (贯穿全景的流光彗尾)
export function tickMeteor(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(1 + Math.random() * 2.5);

  for (let i = 0; i < count; i++) {
    const spawnX = ctx.cx - ctx.discRadius * 1.5 + Math.random() * ctx.discRadius * 3;
    const spawnY = ctx.cy - ctx.discRadius * 1.6;
    const speed = (4.0 + Math.random() * 4.5) * beat * scale;
    
    ctx.particles.push({
      x: spawnX, y: spawnY,
      vx: speed * 0.65,
      vy: speed * 0.75,
      radius: (2.0 + Math.random() * 2.8) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.012 + Math.random() * 0.014,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}
