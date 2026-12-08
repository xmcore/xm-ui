/**
 * effectsHexaOrbit.ts — 六芒星轨引力诗篇 2D 粒子视效引擎
 * 在上下六重歌词轨道上生成微晶星尘、交错反向引力流星与切词超新星冲击波。
 * 单文件严格死锁在 300 行内。
 */
import { EngineContext } from './types';
import { getMouseInteraction, stepParticle, drawGlowCircle, drawGlowArc } from './core';

let lastLyricTrigger = '';

export function tickHexaOrbitGravity(ctx: EngineContext, beat: number) {
  const scale = ctx.discRadius / 60.0;
  const currentLyric = (ctx.currentLyricText && ctx.currentLyricText.trim()) || '';

  // 1. 切词超新星爆发高能引力光芒
  if (currentLyric && currentLyric !== lastLyricTrigger) {
    lastLyricTrigger = currentLyric;

    const burstCount = 42;
    for (let i = 0; i < burstCount; i++) {
      const angle = (i / burstCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
      const speed = (2.5 + Math.random() * 4.5) * scale * beat;
      const r = ctx.discRadius * (1.1 + Math.random() * 0.45);

      ctx.particles.push({
        x: ctx.cx + r * Math.cos(angle),
        y: ctx.cy + r * Math.sin(angle),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: (1.5 + Math.random() * 2.2) * scale,
        color: ctx.getMultiColor(i % 4),
        life: 1.0,
        decay: 0.02 + Math.random() * 0.015,
        history: [],
      });
    }

    ctx.waves.push({
      radius: ctx.discRadius * 1.0,
      maxRadius: ctx.discRadius * 1.6,
      alpha: 0.85,
      lineWidth: 2.2 * scale,
      color: ctx.themeColor,
    });
  }

  // 2. 六重同心轨道引力星尘自旋生成
  const maxParticles = 64;
  if (ctx.particles.length < maxParticles && Math.random() < 0.85) {
    const isTop = Math.random() < 0.55;
    const baseAngle = isTop
      ? -Math.PI + Math.random() * Math.PI
      : Math.random() * Math.PI;

    const trackRatios = [1.18, 1.35, 1.52];
    const trackRatio = trackRatios[Math.floor(Math.random() * trackRatios.length)];
    const r = ctx.discRadius * trackRatio;

    const rotDir = isTop ? 1 : -1;
    const orbitSpeed = (0.015 + Math.random() * 0.02) * rotDir * beat;

    ctx.particles.push({
      x: ctx.cx + r * Math.cos(baseAngle),
      y: ctx.cy + r * Math.sin(baseAngle),
      vx: -Math.sin(baseAngle) * orbitSpeed * r * 0.05,
      vy: Math.cos(baseAngle) * orbitSpeed * r * 0.05,
      radius: (1.2 + Math.random() * 1.6) * scale,
      color: ctx.getMultiColor(Math.floor(Math.random() * 4)),
      life: 1.0,
      decay: 0.008 + Math.random() * 0.008,
      phase: baseAngle,
      targetRatio: r,
      dir: rotDir,
      history: [],
    });
  }

  // 3. 粒子物理自旋与自适应大范围气流推开
  const mouse = getMouseInteraction(ctx);

  ctx.ctx.save();
  for (let i = ctx.particles.length - 1; i >= 0; i--) {
    const p = ctx.particles[i];

    if (p.phase !== undefined && p.targetRatio !== undefined && p.dir !== undefined) {
      p.phase += p.dir * 0.015 * beat;
      const pulse = Math.sin(ctx.customFrameCount * 0.08 + p.phase * 3) * 3.0 * (beat - 1.0) * scale;
      const targetR = p.targetRatio + pulse;

      let tx = ctx.cx + targetR * Math.cos(p.phase);
      let ty = ctx.cy + targetR * Math.sin(p.phase);

      if (mouse.mHover) {
        const dist = Math.hypot(tx - mouse.mx, ty - mouse.my);
        const repelRadius = Math.max(90, 85 * scale);
        if (dist < repelRadius && dist > 0) {
          const force = (1 - dist / repelRadius) * 12.0 * Math.min(2.5, scale);
          tx += ((tx - mouse.mx) / dist) * force;
          ty += ((ty - mouse.my) / dist) * force;
        }
      }

      p.vx += (tx - p.x) * 0.18;
      p.vy += (ty - p.y) * 0.18;
      p.vx *= 0.76;
      p.vy *= 0.76;
    } else if (mouse.mHover) {
      const dist = Math.hypot(p.x - mouse.mx, p.y - mouse.my);
      const repelRadius = Math.max(90, 85 * scale);
      if (dist < repelRadius && dist > 0) {
        const force = (1 - dist / repelRadius) * 4.5 * Math.min(2.5, scale);
        p.vx += ((p.x - mouse.mx) / dist) * force;
        p.vy += ((p.y - mouse.my) / dist) * force;
      }
    }

    if (!stepParticle(p)) {
      ctx.particles.splice(i, 1);
      continue;
    }

    const rgb = ctx.hexToRgb(p.color);
    const rad = p.radius * (0.9 + beat * 0.2);
    drawGlowCircle(ctx.ctx, p.x, p.y, rad, rgb, p.life, { haloRatio: 1.8 });
  }
  ctx.ctx.restore();

  // 4. 渲染扩散光波
  for (let i = ctx.waves.length - 1; i >= 0; i--) {
    const w = ctx.waves[i];
    w.radius += 3.0 * scale * beat;
    w.alpha -= 0.025;
    if (w.alpha <= 0 || w.radius >= w.maxRadius) {
      ctx.waves.splice(i, 1);
      continue;
    }
    const color = w.color || ctx.themeColor;
    const waveRgb = ctx.hexToRgb(color);
    drawGlowArc(ctx.ctx, ctx.cx, ctx.cy, w.radius, 0, Math.PI * 2, waveRgb, w.alpha, w.lineWidth, 2.2);
  }
}
