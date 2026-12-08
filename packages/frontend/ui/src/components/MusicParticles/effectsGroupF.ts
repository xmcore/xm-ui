/** effectsGroupF.ts — 2D 唱片爆裂粒子特效组 F (琉璃幻蝶、超新星、魔法星芒、雷暴、凤羽火羽) */
import { EngineContext } from './types';
import { getMouseInteraction, applyMouseRepulsion, stepParticle, rgba, drawGlowArc } from './core';

// 26. crystal_butterfly: 琉璃幻蝶羽翼 (晶莹琉璃多翼蝴蝶、钻石星尘拖尾与3D翻飞)
export function tickCrystalButterfly(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const maxButterflies = 10;
  if (ctx.particles.filter(p => !p.isChild).length < maxButterflies && Math.random() < 0.35) {
    const theta = Math.random() * Math.PI * 2;
    const r = ctx.discRadius * (0.85 + Math.random() * 0.55);
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(theta),
      y: ctx.cy + r * Math.sin(theta),
      vx: (-Math.sin(theta) * 1.2 + (Math.random() - 0.5) * 0.8) * scale,
      vy: (Math.cos(theta) * 1.2 + (Math.random() - 0.5) * 0.8 - 0.5) * scale,
      radius: (9.0 + Math.random() * 6.0) * scale,
      color: ctx.getMultiColor(Math.floor(Math.random() * 4)),
      life: 1.0,
      decay: 0.003 + Math.random() * 0.003,
      phase: Math.random() * Math.PI * 2,
      rotation: theta,
      history: []
    });
  }

  const mouse = getMouseInteraction(ctx);

  ctx.ctx.save();
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const p = ctx.particles[i];

    // 鼠标吹拂推开与惊散逃逸
    applyMouseRepulsion(p, mouse, scale);
    
    if (p.isChild) {
      if (!stepParticle(p)) {
        ctx.particles.splice(i, 1);
        continue;
      }
      ctx.ctx.beginPath();
      ctx.ctx.arc(p.x, p.y, p.radius * p.life, 0, Math.PI * 2);
      ctx.ctx.fillStyle = rgba(ctx.hexToRgb(p.color), p.life * 0.95);
      ctx.ctx.fill();
      continue;
    }

    p.phase = (p.phase || 0) + (0.16 + beat * 0.1);
    const flapScale = Math.abs(Math.cos(p.phase)) * 0.85 + 0.15;
    p.vx += (Math.random() - 0.5) * 0.1 * scale;
    p.vy += (Math.random() - 0.5) * 0.1 * scale;
    p.x += p.vx * beat;
    p.y += p.vy * beat;
    p.life -= p.decay;

    if (p.life <= 0) {
      ctx.particles.splice(i, 1);
      continue;
    }

    if (Math.random() < 0.6) {
      ctx.particles.push({
        x: p.x + (Math.random() - 0.5) * 4 * scale, y: p.y + (Math.random() - 0.5) * 4 * scale,
        vx: -p.vx * 0.2 + (Math.random() - 0.5) * 0.5 * scale, vy: -p.vy * 0.2 + (Math.random() - 0.5) * 0.5 * scale,
        radius: (1.2 + Math.random() * 2.0) * scale, color: p.color, life: 0.9, decay: 0.02 + Math.random() * 0.02,
        isChild: true, history: []
      });
    }

    const heading = Math.atan2(p.vy, p.vx) + Math.PI / 2;
    const rgb = ctx.hexToRgb(p.color);

    ctx.ctx.save();
    ctx.ctx.translate(p.x, p.y);
    ctx.ctx.rotate(heading);

    // 身体与触角
    ctx.ctx.beginPath();
    ctx.ctx.ellipse(0, 0, 1.2 * scale, p.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.ctx.fillStyle = `rgba(255, 255, 255, ${p.life * 0.95})`;
    ctx.ctx.fill();

    // 双层晶莹琉璃多翼 (双层描边外晕 + 核心翼，免除 shadowBlur)
    for (const dir of [-1, 1]) {
      ctx.ctx.beginPath();
      ctx.ctx.moveTo(0, -p.radius * 0.2);
      ctx.ctx.bezierCurveTo(dir * p.radius * 1.5 * flapScale, -p.radius * 1.2, dir * p.radius * 1.8 * flapScale, -p.radius * 0.2, dir * p.radius * 0.4 * flapScale, p.radius * 0.2);
      ctx.ctx.closePath();
      ctx.ctx.fillStyle = `rgba(${rgb}, ${p.life * 0.55})`;
      ctx.ctx.strokeStyle = `rgba(255, 255, 255, ${p.life * 0.85})`;
      ctx.ctx.lineWidth = 1.0;
      ctx.ctx.fill();
      ctx.ctx.stroke();

      ctx.ctx.beginPath();
      ctx.ctx.moveTo(0, p.radius * 0.1);
      ctx.ctx.bezierCurveTo(dir * p.radius * 1.2 * flapScale, p.radius * 0.3, dir * p.radius * 1.1 * flapScale, p.radius * 1.0, 0, p.radius * 0.6);
      ctx.ctx.closePath();
      ctx.ctx.fillStyle = `rgba(${rgb}, ${p.life * 0.35})`;
      ctx.ctx.fill();
      ctx.ctx.stroke();

      ctx.ctx.beginPath();
      ctx.ctx.moveTo(0, 0);
      ctx.ctx.lineTo(dir * p.radius * 1.3 * flapScale, -p.radius * 0.6);
      ctx.ctx.moveTo(0, 0);
      ctx.ctx.lineTo(dir * p.radius * 0.9 * flapScale, p.radius * 0.5);
      ctx.ctx.strokeStyle = `rgba(255, 255, 255, ${p.life * 0.5})`;
      ctx.ctx.lineWidth = 0.8;
      ctx.ctx.stroke();
    }
    ctx.ctx.restore();
  }
  ctx.ctx.restore();
}

// 27. supernova_shock: 超新星恒星坍缩
export function tickSupernovaShock(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  if (beat > 1.25 || Math.random() < 0.18) {
    ctx.waves.push({
      radius: ctx.discRadius * 0.9,
      maxRadius: ctx.discRadius * (2.2 + beat * 0.8),
      alpha: 0.9,
      lineWidth: 3.5 * scale,
      color: ctx.getMultiColor(Math.floor(Math.random() * 3))
    });
  }

  const count = Math.floor((3 + Math.random() * 5) * beat);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (3.5 + Math.random() * 7.0) * beat * scale;
    ctx.particles.push({
      x: ctx.cx + ctx.discRadius * Math.cos(angle),
      y: ctx.cy + ctx.discRadius * Math.sin(angle),
      vx: speed * Math.cos(angle),
      vy: speed * Math.sin(angle),
      radius: (2.0 + Math.random() * 3.5) * scale,
      color: ctx.getMultiColor(i),
      life: 1.0,
      decay: 0.015 + Math.random() * 0.02,
      history: []
    });
  }

  const waves = ctx.waves;
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i];
    w.radius += (2.2 + beat * 2.0) * scale;
    w.alpha -= 0.02;
    if (w.alpha <= 0 || w.radius >= w.maxRadius) {
      waves.splice(i, 1);
      continue;
    }
    const color = w.color || ctx.themeColor;
    const waveRgb = ctx.hexToRgb(color);
    drawGlowArc(ctx.ctx, ctx.cx, ctx.cy, w.radius, 0, Math.PI * 2, waveRgb, w.alpha, w.lineWidth, 2.5);
  }

  ctx.updateAndDrawParticles((p) => {
    p.vx *= 0.97;
    p.vy *= 0.97;
  });
}

// 28. magic_astrolabe: 符文魔法星芒阵
export function tickMagicAstrolabe(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const rot = ctx.customFrameCount * 0.012;
  const r = ctx.discRadius * (1.15 + Math.sin(ctx.customFrameCount * 0.05) * 0.05 * beat);

  ctx.ctx.save();
  ctx.ctx.translate(ctx.cx, ctx.cy);
  ctx.ctx.rotate(rot);

  for (let t = 0; t < 2; t++) {
    ctx.ctx.beginPath();
    const offsetAngle = t * (Math.PI / 3);
    for (let k = 0; k < 3; k++) {
      const a = offsetAngle + k * ((Math.PI * 2) / 3);
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      if (k === 0) ctx.ctx.moveTo(x, y);
      else ctx.ctx.lineTo(x, y);
    }
    ctx.ctx.closePath();
    const strokeColor = ctx.getMultiColor(t);
    ctx.ctx.strokeStyle = rgba(ctx.hexToRgb(strokeColor), 0.65 * beat);
    ctx.ctx.lineWidth = 1.8 * scale;
    ctx.ctx.stroke();
  }
  ctx.ctx.restore();

  if (Math.random() < 0.5) {
    const angle = Math.random() * Math.PI * 2;
    ctx.particles.push({
      x: ctx.cx + r * Math.cos(angle), y: ctx.cy + r * Math.sin(angle),
      vx: (Math.random() - 0.5) * 0.6 * scale, vy: (-1.2 - Math.random() * 1.5) * scale,
      radius: (1.5 + Math.random() * 2.5) * scale, color: '#fbbf24', life: 1.0, decay: 0.015, history: []
    });
  }

  ctx.updateAndDrawParticles();
}

// 29. lightning_storm: 雷暴闪电网阵
export function tickLightningStorm(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const numBolts = Math.floor(1 + Math.random() * 2 * beat);

  ctx.ctx.save();
  for (let b = 0; b < numBolts; b++) {
    const startAngle = Math.random() * Math.PI * 2;
    const length = ctx.discRadius * (0.6 + Math.random() * 0.8 * beat);
    let curX = ctx.cx + ctx.discRadius * Math.cos(startAngle);
    let curY = ctx.cy + ctx.discRadius * Math.sin(startAngle);

    ctx.ctx.beginPath();
    ctx.ctx.moveTo(curX, curY);
    const segments = 6;
    for (let s = 0; s < segments; s++) {
      const stepR = (length / segments);
      const angle = startAngle + (Math.random() - 0.5) * 0.7;
      curX += stepR * Math.cos(angle);
      curY += stepR * Math.sin(angle);
      ctx.ctx.lineTo(curX, curY);
    }

    const boltColor = ctx.getMultiColor(b % 3);
    const boltRgb = ctx.hexToRgb(boltColor);
    ctx.ctx.strokeStyle = rgba(boltRgb, 0.95);
    ctx.ctx.lineWidth = (1.5 + Math.random() * 2.0) * scale;
    ctx.ctx.stroke();
  }
  ctx.ctx.restore();

  if (Math.random() < 0.45) {
    const a = Math.random() * Math.PI * 2;
    ctx.particles.push({
      x: ctx.cx + ctx.discRadius * Math.cos(a), y: ctx.cy + ctx.discRadius * Math.sin(a),
      vx: (Math.random() - 0.5) * 3.0 * scale, vy: (Math.random() - 0.5) * 3.0 * scale,
      radius: (1.5 + Math.random() * 2.0) * scale, color: '#38bdf8', life: 1.0, decay: 0.03, history: []
    });
  }

  ctx.updateAndDrawParticles();
}

// 30. phoenix_flame: 涅槃凤羽火羽
export function tickPhoenixFlame(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const count = Math.floor(3 + Math.random() * 4 * beat);

  for (let i = 0; i < count; i++) {
    const isLeft = Math.random() > 0.5;
    const px = ctx.cx + (isLeft ? -ctx.discRadius * 0.85 : ctx.discRadius * 0.85);
    const py = ctx.cy + ctx.discRadius * (0.1 + Math.random() * 0.4);
    const flameColor = Math.random() > 0.4 ? '#f59e0b' : '#ef4444';
    ctx.particles.push({
      x: px, y: py, vx: (isLeft ? -1.8 - Math.random() * 2.5 : 1.8 + Math.random() * 2.5) * scale,
      vy: (-2.2 - Math.random() * 3.5) * beat * scale, radius: (2.5 + Math.random() * 4.0) * scale,
      color: flameColor, life: 1.0, decay: 0.014 + Math.random() * 0.016, history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    p.radius *= 0.98;
    p.vy -= 0.06 * scale;
  });
}
