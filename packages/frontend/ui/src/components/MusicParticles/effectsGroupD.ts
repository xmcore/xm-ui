import { EngineContext } from './types';
import { applyDiscBoundaryConstraints } from './core';

// 6. crystal_shatter: 璀璨晶钻迸射
export function tickCrystalShatter(ctx: EngineContext, beat: number) {
  const { cx, cy, discRadius, themeColor, particles } = ctx;
  const scale = Math.max(0.45, discRadius / 60.0);

  // 晶体碎屑迸发
  if (Math.random() < 0.45 || beat > 1.2) {
    const burstCount = beat > 1.2 ? 4 : 2;
    for (let i = 0; i < burstCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const px = cx + discRadius * Math.cos(angle);
      const py = cy + discRadius * Math.sin(angle);
      
      const speed = (1.2 + Math.random() * 2.2) * beat * scale;
      const vx = Math.cos(angle) * speed + (Math.random() - 0.5) * 0.8 * scale;
      const vy = Math.sin(angle) * speed + (Math.random() - 0.5) * 0.8 * scale;

      const colors = ['#ffffff', '#a5f3fc', '#e0e7ff', themeColor];
      particles.push({
        x: px, y: py, vx, vy,
        radius: (1.5 + Math.random() * 2.0) * scale,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1.0, decay: 0.015 + Math.random() * 0.015,
        history: []
      });
    }
  }

  ctx.updateAndDrawParticles((p) => {
    // 晶体减速阻尼
    p.vx *= 0.96;
    p.vy *= 0.96;
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 7. nebula_ribbon: 星河流光丝带
export function tickNebulaRibbon(ctx: EngineContext, beat: number) {
  const { cx, cy, discRadius, themeColor, particles, customFrameCount } = ctx;
  const scale = Math.max(0.45, discRadius / 60.0);
  const time = customFrameCount * 0.04;

  const ribbonCount = 2;
  for (let r = 0; r < ribbonCount; r++) {
    const dir = r === 0 ? 1 : -1;
    const angle = (time * 1.5 * dir) + (r * Math.PI) + (Math.random() * 0.15);
    const radiusOffset = (Math.sin(time * 3 + r * 2) * 12 + 10) * scale;
    const px = cx + (discRadius + radiusOffset) * Math.cos(angle);
    const py = cy + (discRadius + radiusOffset) * Math.sin(angle);

    const speed = (1.0 + Math.random() * 0.8) * beat * scale;
    const vx = -Math.sin(angle) * speed * dir;
    const vy = Math.cos(angle) * speed * dir;

    particles.push({
      x: px, y: py, vx, vy,
      radius: (1.2 + Math.random() * 1.6) * scale,
      color: r === 0 ? themeColor : '#38bdf8',
      life: 1.0, decay: 0.012 + Math.random() * 0.01,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 8. cosmic_dust: 暗物质引力透镜
export function tickCosmicDust(ctx: EngineContext, beat: number) {
  const { cx, cy, discRadius, themeColor, particles, customFrameCount } = ctx;
  const scale = Math.max(0.45, discRadius / 60.0);
  const time = customFrameCount * 0.03;

  if (Math.random() < 0.6) {
    const angle = Math.random() * Math.PI * 2;
    const spawnDist = discRadius * (1.2 + Math.random() * 0.9);
    const px = cx + Math.cos(angle) * spawnDist;
    const py = cy + Math.sin(angle) * spawnDist;

    // 旋转切向初速度 + 弱向心速度
    const orbitSpeed = (1.1 + Math.random() * 0.7) * beat * scale;
    const vx = -Math.sin(angle) * orbitSpeed;
    const vy = Math.cos(angle) * orbitSpeed;

    particles.push({
      x: px, y: py, vx, vy,
      radius: (0.9 + Math.random() * 1.5) * scale,
      color: Math.random() < 0.4 ? '#c084fc' : themeColor,
      life: 1.0, decay: 0.01 + Math.random() * 0.012,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    // 强大黑洞引力场拉扯向心
    const dx = cx - p.x;
    const dy = cy - p.y;
    const d = Math.sqrt(dx * dx + dy * dy);
    if (d > 0) {
      const pull = (0.025 * scale) / (d * 0.003 + 1);
      p.vx += (dx / d) * pull;
      p.vy += (dy / d) * pull;
    }
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 9. pulse_sonar: 超重低音冲击波
export function tickPulseSonar(ctx: EngineContext, beat: number) {
  const { cx, cy, discRadius, themeColor, particles } = ctx;
  const scale = Math.max(0.45, discRadius / 60.0);

  // 击拍强脉冲环形扩散 (360度冲击波环)
  const spawnRate = beat > 1.12 ? 24 : 8;
  if (beat > 1.10 || Math.random() < 0.35) {
    for (let i = 0; i < spawnRate; i++) {
      const angle = (i / spawnRate) * Math.PI * 2 + (Math.random() * 0.1 - 0.05);
      const px = cx + discRadius * Math.cos(angle);
      const py = cy + discRadius * Math.sin(angle);
      
      const speed = (2.2 + (beat - 1.0) * 4.5) * scale;
      const isBright = Math.random() < 0.4;
      particles.push({
        x: px, y: py,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: (isBright ? 2.2 : 1.2 + (beat - 1.0) * 2.0) * scale,
        color: isBright ? '#ffffff' : themeColor,
        life: 0.9, decay: 0.022,
        history: []
      });
    }
  }

  ctx.updateAndDrawParticles((p) => {
    p.vx *= 0.96;
    p.vy *= 0.96;
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}

// 10. prism_rainbow: 棱镜霓虹光谱
export function tickPrismRainbow(ctx: EngineContext, beat: number) {
  const { cx, cy, discRadius, particles, customFrameCount } = ctx;
  const scale = Math.max(0.45, discRadius / 60.0);
  const time = customFrameCount * 0.06;

  const count = beat > 1.15 ? 4 : 2;
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const px = cx + discRadius * Math.cos(angle);
    const py = cy + discRadius * Math.sin(angle);

    // 计算连续 HSV 七彩色相 (0 ~ 360)
    const hue = Math.floor((((angle / (Math.PI * 2)) + time * 0.25) % 1.0) * 360);
    const rainbowColor = `hsl(${hue}, 95%, 65%)`;

    const speed = (1.2 + Math.random() * 2.0) * beat * scale;
    const spiralSpeed = (0.6 + Math.random() * 0.6) * scale;
    const vx = Math.cos(angle) * speed - Math.sin(angle) * spiralSpeed;
    const vy = Math.sin(angle) * speed + Math.cos(angle) * spiralSpeed;

    particles.push({
      x: px, y: py, vx, vy,
      radius: (1.4 + Math.random() * 1.8) * scale,
      color: rainbowColor,
      life: 1.0, decay: 0.012 + Math.random() * 0.01,
      history: []
    });
  }

  ctx.updateAndDrawParticles((p) => {
    applyDiscBoundaryConstraints(p, ctx, scale, beat);
  });
}
