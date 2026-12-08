import { EngineContext } from './types';
import { getMouseInteraction, rgba } from './core';

// 6. wave: 声呐涟漪 (纯微晶粒子点阵同心扩散声学声呐)
export function tickWave(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  
  // 节奏脉冲触发新的同心点阵声呐圈
  if (Math.random() < 0.32 || beat > 1.15) {
    const colorIdx = Math.floor(Math.random() * 3);
    ctx.waves.push({
      radius: ctx.discRadius * 0.98,
      maxRadius: ctx.discRadius * (1.9 + beat * 0.8),
      alpha: 0.9,
      lineWidth: (1.8 + Math.random() * 1.5) * scale,
      color: ctx.getMultiColor(colorIdx),
    });
  }

  const waves = ctx.waves;
  const dotCount = 42; // 每圈声呐环的点阵密度
  const mouse = getMouseInteraction(ctx);

  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.radius += (1.5 + beat * 1.6) * scale;
    w.alpha -= 0.015;

    if (w.alpha <= 0 || w.radius >= w.maxRadius) {
      waves.splice(i, 1);
      continue;
    }

    const waveColor = w.color || ctx.themeColor;
    const rgb = ctx.hexToRgb(waveColor);
    const progress = (w.radius - ctx.discRadius * 0.98) / (w.maxRadius - ctx.discRadius * 0.98);
    const dotSize = Math.max(1.2, (2.8 - progress * 1.4) * scale);

    ctx.ctx.save();
    ctx.ctx.fillStyle = rgba(rgb, w.alpha);

    // 用点阵 (Point Matrix) 沿同心环形轨迹绘制声呐点，响应鼠标推散
    for (let k = 0; k < dotCount; k++) {
      const angle = (k / dotCount) * Math.PI * 2 + (progress * 0.15);
      let px = ctx.cx + Math.cos(angle) * w.radius;
      let py = ctx.cy + Math.sin(angle) * w.radius;

      if (mouse.mHover) {
        const dx = px - mouse.mx;
        const dy = py - mouse.my;
        const dist = Math.hypot(dx, dy);
        const repelR = Math.max(85, 80 * scale);
        if (dist < repelR && dist > 0) {
          const power = (1 - dist / repelR) * 24 * Math.min(2.0, scale);
          px += (dx / dist) * power;
          py += (dy / dist) * power;
        }
      }

      ctx.ctx.beginPath();
      ctx.ctx.arc(px, py, dotSize, 0, Math.PI * 2);
      ctx.ctx.fill();
    }

    ctx.ctx.restore();
  }
}

// 7. fireflies: 夜光萤火虫 (多色发光群聚与优雅悬浮呼吸)
export function tickFireflies(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const maxCount = 45;

  if (ctx.particles.length < maxCount && Math.random() < 0.6) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (1.05 + Math.random() * 1.2);
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: (Math.random() - 0.5) * 1.2 * scale,
      vy: (Math.random() - 0.5) * 1.2 * scale,
      radius: (2.0 + Math.random() * 3.5) * scale,
      color: ctx.getMultiColor(Math.floor(Math.random() * 3)),
      life: 1.0,
      decay: 0.004 + Math.random() * 0.006,
      phase: Math.random() * Math.PI * 2,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    p.phase = (p.phase || 0) + 0.045;
    p.vx += Math.sin(p.phase) * 0.08 * scale;
    p.vy += Math.cos(p.phase * 0.8) * 0.08 * scale;
    p.vx *= 0.985;
    p.vy *= 0.985;

    // 柔和向心扰动
    const dx = ctx.cx - p.x;
    const dy = ctx.cy - p.y;
    const dist = Math.hypot(dx, dy);
    if (dist > ctx.discRadius * 2.2) {
      p.vx += (dx / dist) * 0.04;
      p.vy += (dy / dist) * 0.04;
    }
  });
}

// 8. vortex: 星云黑洞 (高维引力螺旋吸入与高能等离子爆发)
export function tickVortex(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(2 + Math.random() * 3 * beat);

  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (1.8 + Math.random() * 1.2);
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: 0,
      vy: 0,
      radius: (1.5 + Math.random() * 2.8) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.008 + Math.random() * 0.01,
      angle: theta,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    const dx = ctx.cx - p.x;
    const dy = ctx.cy - p.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 5) {
      const pull = (1.4 + beat * 1.2) * scale;
      const normalX = dx / dist;
      const normalY = dy / dist;
      const tangentX = -normalY;
      const tangentY = normalX;

      p.vx = (normalX * 0.65 + tangentX * 1.6) * pull;
      p.vy = (normalY * 0.65 + tangentY * 1.6) * pull;
    }
  });
}

// 9. snow: 音符冬雪 (晶莹纷飞随风飘舞)
export function tickSnow(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const spawnCount = Math.floor(2 + Math.random() * 2);

  for (let i = 0; i < spawnCount; i++) {
    const spawnX = ctx.cx - ctx.discRadius * 1.6 + Math.random() * ctx.discRadius * 3.2;
    const spawnY = ctx.cy - ctx.discRadius * 1.5;

    ctx.particles.push({
      x: spawnX,
      y: spawnY,
      vx: (Math.random() - 0.5) * 0.6 * scale,
      vy: (1.0 + Math.random() * 1.6) * beat * scale,
      radius: (1.8 + Math.random() * 3.0) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.006 + Math.random() * 0.008,
      phase: Math.random() * Math.PI * 2,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    p.phase = (p.phase || 0) + 0.04;
    p.vx += Math.sin(p.phase) * 0.06 * scale;
    if (ctx.windSpeed) p.vx += ctx.windSpeed * 0.01 * scale;
  });
}

// 10. spark: 电石火花 (高能激烈弹射与强阻尼火花)
export function tickSpark(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const sparkCount = Math.floor((4 + Math.random() * 6) * beat);

  for (let i = 0; i < sparkCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (3.5 + Math.random() * 6.5) * beat * scale;
    
    ctx.particles.push({
      x: ctx.cx + ctx.discRadius * 0.98 * Math.cos(angle),
      y: ctx.cy + ctx.discRadius * 0.98 * Math.sin(angle),
      vx: speed * Math.cos(angle) + (Math.random() - 0.5) * 2,
      vy: speed * Math.sin(angle) + (Math.random() - 0.5) * 2,
      radius: (1.2 + Math.random() * 2.2) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.025 + Math.random() * 0.035,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    p.vx *= 0.95;
    p.vy *= 0.95;
    p.vy += 0.08 * scale;
  });
}
