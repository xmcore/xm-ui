import { EngineContext } from './types';
import { rgba, drawGlowArc } from './core';

// 11. plasma_halo: 量子电浆光环 (多重能量环动态脉冲)
export function tickPlasmaHalo(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(2 + Math.random() * 3);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (0.96 + Math.random() * 0.12);
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(angle),
      y: ctx.cy + r * Math.sin(angle),
      vx: (Math.random() - 0.5) * 1.5 * scale,
      vy: (Math.random() - 0.5) * 1.5 * scale,
      radius: (2.2 + Math.random() * 3.5) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.01 + Math.random() * 0.015,
      history: []
    });
  }

  // 绘制多重能量电浆外圈 (外晕 + 主环，免除高开销 shadowBlur)
  const ringR = ctx.discRadius * (1.05 + Math.sin(ctx.customFrameCount * 0.08) * 0.08 * beat);
  const plasmaRgb = ctx.hexToRgb(ctx.themeColor);
  drawGlowArc(ctx.ctx, ctx.cx, ctx.cy, ringR, 0, Math.PI * 2, plasmaRgb, 0.7, 2.5 * scale, 2.4);

  ctx.updateAndDrawParticles();
}

// 12. hologram_matrix: 赛博全息网阵 (高能全息雷达网格与激光互联矩阵)
export function tickHologramMatrix(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const targetCount = 38;

  if (ctx.particles.length < targetCount && Math.random() < 0.7) {
    const angle = Math.random() * Math.PI * 2;
    const dist = ctx.discRadius * (1.1 + Math.random() * 1.2);
    ctx.particles.push({
      x: ctx.cx + dist * Math.cos(angle),
      y: ctx.cy + dist * Math.sin(angle),
      vx: (Math.random() - 0.5) * 0.8 * scale,
      vy: (Math.random() - 0.5) * 0.8 * scale,
      radius: (2.0 + Math.random() * 2.5) * scale,
      color: ctx.getMultiColor(Math.floor(Math.random() * 3)),
      life: 1.0,
      decay: 0.005 + Math.random() * 0.008,
      history: []
    });
  }

  // 绘制粒子间激光网格连线 (Matrix Mesh Connections)
  const particles = ctx.particles;
  ctx.ctx.save();
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const p1 = particles[i];
      const p2 = particles[j];
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const maxConnectDist = 65 * scale;
      if (dist < maxConnectDist) {
        const alpha = (1 - dist / maxConnectDist) * Math.min(p1.life, p2.life) * 0.35 * beat;
        ctx.ctx.beginPath();
        ctx.ctx.moveTo(p1.x, p1.y);
        ctx.ctx.lineTo(p2.x, p2.y);
        ctx.ctx.strokeStyle = rgba(ctx.hexToRgb(p1.color), alpha);
        ctx.ctx.lineWidth = 1.0;
        ctx.ctx.stroke();
      }
    }
  }
  ctx.ctx.restore();

  ctx.updateAndDrawParticles((p) => {
    p.vx *= 0.99;
    p.vy *= 0.99;
  });
}

// 13. superstring_vibe: 超弦琴弦共振
export function tickSuperstringVibe(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const numStrings = 8;

  ctx.ctx.save();
  for (let s = 0; s < numStrings; s++) {
    const angle = (s / numStrings) * Math.PI * 2 + ctx.customFrameCount * 0.015;
    const startR = ctx.discRadius * 0.95;
    const endR = ctx.discRadius * (1.8 + beat * 0.5);
    
    ctx.ctx.beginPath();
    const sx = ctx.cx + startR * Math.cos(angle);
    const sy = ctx.cy + startR * Math.sin(angle);
    const ex = ctx.cx + endR * Math.cos(angle);
    const ey = ctx.cy + endR * Math.sin(angle);
    
    // 中间控制点受波幅扰动
    const midR = (startR + endR) / 2;
    const offset = Math.sin(ctx.customFrameCount * 0.2 + s) * 18 * beat * scale;
    const mx = ctx.cx + midR * Math.cos(angle) - Math.sin(angle) * offset;
    const my = ctx.cy + midR * Math.sin(angle) + Math.cos(angle) * offset;

    ctx.ctx.moveTo(sx, sy);
    ctx.ctx.quadraticCurveTo(mx, my, ex, ey);
    const strokeColor = ctx.getMultiColor(s % 3);
    ctx.ctx.strokeStyle = rgba(ctx.hexToRgb(strokeColor), 0.45);
    ctx.ctx.lineWidth = 1.5 * scale;
    ctx.ctx.stroke();
  }
  ctx.ctx.restore();

  if (Math.random() < 0.4) {
    const a = Math.random() * Math.PI * 2;
    ctx.particles.push({
      x: ctx.cx + ctx.discRadius * 1.2 * Math.cos(a),
      y: ctx.cy + ctx.discRadius * 1.2 * Math.sin(a),
      vx: Math.cos(a) * 1.5 * beat * scale,
      vy: Math.sin(a) * 1.5 * beat * scale,
      radius: 2.0 * scale,
      color: ctx.getMultiColor(1),
      life: 1.0,
      decay: 0.02,
      history: []
    });
  }

  ctx.updateAndDrawParticles();
}

// 14. solar_flare: 日冕耀斑爆发
export function tickSolarFlare(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(3 + Math.random() * 4 * beat);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (2.2 + Math.random() * 4.5) * beat * scale;
    ctx.particles.push({
      x: ctx.cx + ctx.discRadius * Math.cos(angle),
      y: ctx.cy + ctx.discRadius * Math.sin(angle),
      vx: speed * Math.cos(angle) + (Math.random() - 0.5) * 1.2,
      vy: speed * Math.sin(angle) + (Math.random() - 0.5) * 1.2,
      radius: (2.5 + Math.random() * 4.0) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.015 + Math.random() * 0.02,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    p.radius *= 0.985;
  });
}

// 15. quantum_tunnel: 时空曲率跃迁
export function tickQuantumTunnel(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(2 + Math.random() * 3);

  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (0.8 + Math.random() * 0.2);
    const speed = (3.0 + Math.random() * 4.0) * beat * scale;
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(angle),
      y: ctx.cy + r * Math.sin(angle),
      vx: speed * Math.cos(angle),
      vy: speed * Math.sin(angle),
      radius: (1.5 + Math.random() * 2.5) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.018 + Math.random() * 0.022,
      history: []
    });
  }

  ctx.updateAndDrawParticles();
}
