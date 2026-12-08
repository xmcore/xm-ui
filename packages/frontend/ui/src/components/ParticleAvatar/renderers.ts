import type { AvatarConfig, Particle, MouseState, RippleEffect, ParticleShape, MotionPattern } from './types';
import { drawSingleParticle } from './particleShapes';
import { renderThemeAtmosphere, renderThemeRings, renderRipples, renderCustomTotem, renderPhotoWithHalo } from './totemRenderers';

// 确定性伪随机数生成器（基于 seed）
export function createSeededRandom(seedStr: string) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

export function initParticles(config: AvatarConfig, width: number, height: number): Particle[] {
  const random = createSeededRandom(config.seed || 'xm-avatar');
  const count = config.particleCount || 140;
  const particles: Particle[] = [];
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.min(width, height) * 0.45;
  const minR = config.imageSrc ? (width * 0.5 * (config.haloScale || 0.52)) + 6 : 4;

  const baseSize = config.particleSize || 2.5;
  const shape: ParticleShape = config.particleShape || 'circle';

  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2;
    let orbitRadius = minR + Math.sqrt(random()) * (maxR - minR);
    if (config.theme === 'koi') {
      orbitRadius = minR + (0.15 + random() * 0.8) * (maxR - minR);
    } else if (config.theme === 'zen') {
      orbitRadius = minR + ((i % 4 + 1) / 4.5) * (maxR - minR);
    } else if (config.theme === 'blackhole') {
      orbitRadius = minR + Math.pow(random(), 1.5) * (maxR - minR);
    }

    const x = cx + Math.cos(angle) * orbitRadius;
    const y = cy + Math.sin(angle) * orbitRadius;

    let color = config.primaryColor;
    if (config.palette) {
      const pColors = [config.palette.dominant, config.palette.highlight, config.palette.accent, config.palette.deep];
      color = pColors[i % pColors.length];
    } else {
      color = random() > 0.4 ? config.primaryColor : config.secondaryColor;
    }

    particles.push({
      x,
      y,
      baseX: x,
      baseY: y,
      vx: 0,
      vy: 0,
      size: Math.max(0.8, baseSize * (0.6 + random() * 0.8)),
      color,
      alpha: 0.45 + random() * 0.55,
      angle,
      orbitRadius,
      speed: (0.006 + random() * 0.016) * (config.speed || 1),
      pulseOffset: random() * Math.PI * 2,
      shape,
      rot: random() * Math.PI * 2,
      rotSpeed: (random() - 0.5) * 0.05,
      trail: [],
    });
  }

  return particles;
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  particles: Particle[],
  config: AvatarConfig,
  width: number,
  height: number,
  mouse: MouseState,
  ripples: RippleEffect[],
  time: number,
  imageElement?: HTMLImageElement | null
) {
  ctx.clearRect(0, 0, width, height);
  const cx = width / 2;
  const cy = height / 2;
  const t = time * 0.001;

  renderThemeAtmosphere(ctx, config, cx, cy, width, t);
  renderThemeRings(ctx, config, cx, cy, width, t);
  renderRipples(ctx, ripples);

  const mouseRange = Math.min(width, height) * 0.42;
  const motion: MotionPattern = config.motionPattern || 'orbit';
  const tiltRad = ((config.tiltAngle || 0) * Math.PI) / 180;

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.angle += p.speed;
    p.rot = (p.rot || 0) + (p.rotSpeed || 0.02);

    let relX = 0;
    let relY = 0;
    const r = p.orbitRadius;

    // 🌟 多维运动力学方程求解
    switch (motion) {
      case 'spiral': {
        const spiralR = r * (0.75 + 0.25 * Math.sin(t * 1.8 + p.angle * 2));
        relX = Math.cos(p.angle) * spiralR;
        relY = Math.sin(p.angle) * spiralR;
        break;
      }
      case 'lissajous': {
        relX = Math.cos(p.angle * 2 + t * 0.8) * r;
        relY = Math.sin(p.angle * 3 + t * 0.6) * (r * 0.75);
        break;
      }
      case 'wave': {
        const waveOffset = Math.sin(p.angle * 5 + t * 3.5) * (r * 0.14);
        relX = Math.cos(p.angle) * (r + waveOffset);
        relY = Math.sin(p.angle) * (r + waveOffset);
        break;
      }
      case 'chaos': {
        const chaosX = Math.sin(t * 3 + p.pulseOffset) * 6;
        const chaosY = Math.cos(t * 2.5 + p.pulseOffset) * 6;
        relX = Math.cos(p.angle) * r + chaosX;
        relY = Math.sin(p.angle) * r + chaosY;
        break;
      }
      case 'fountain': {
        const progress = ((t * (config.speed || 1) * 0.2 + p.pulseOffset) % (Math.PI * 2)) / (Math.PI * 2);
        const burstR = (Math.min(width, height) * 0.1) + progress * (r - 4);
        relX = Math.cos(p.angle) * burstR;
        relY = Math.sin(p.angle) * burstR;
        break;
      }
      case 'rose': {
        const k = 3;
        const roseR = r * (0.4 + 0.6 * Math.abs(Math.cos(k * p.angle)));
        relX = Math.cos(p.angle) * roseR;
        relY = Math.sin(p.angle) * roseR;
        break;
      }
      case 'vortex': {
        const spinBoost = 30 / (r + 15);
        const vAngle = p.angle + t * spinBoost;
        relX = Math.cos(vAngle) * r;
        relY = Math.sin(vAngle) * r;
        break;
      }
      case 'orbit':
      default: {
        relX = Math.cos(p.angle) * r;
        relY = Math.sin(p.angle) * r;
        if (config.theme === 'koi') {
          relX += Math.sin(t * 3 + p.angle * 2) * 5;
          relY += Math.cos(t * 3 + p.angle * 2) * 5;
        } else if (config.theme === 'healing') {
          const breathe = Math.sin(t * 2 + p.pulseOffset) * 6;
          relX *= (1 + 0.05 * (breathe / 6));
          relY *= (1 + 0.05 * (breathe / 6));
        }
        break;
      }
    }

    // 🌟 3D 空间倾角投影变换
    let targetX = cx + (relX * Math.cos(tiltRad) - relY * Math.sin(tiltRad) * 0.65);
    let targetY = cy + (relX * Math.sin(tiltRad) + relY * Math.cos(tiltRad) * 0.65);

    // 鼠标物理引力/斥力场
    if (mouse.active && config.interactive) {
      const dx = targetX - mouse.x;
      const dy = targetY - mouse.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < mouseRange && dist > 0) {
        if (mouse.down && config.theme === 'blackhole') {
          const pull = (1 - dist / mouseRange) * 50;
          targetX -= (dx / dist) * pull;
          targetY -= (dy / dist) * pull;
        } else if (config.theme === 'healing') {
          const pull = (1 - dist / mouseRange) * 16;
          targetX -= (dx / dist) * pull;
          targetY -= (dy / dist) * pull;
        } else {
          const push = (1 - dist / mouseRange) * 32;
          targetX += (dx / dist) * push;
          targetY += (dy / dist) * push;
        }
      }
    }

    p.x += (targetX - p.x) * 0.12;
    p.y += (targetY - p.y) * 0.12;

    // 绘制多形态粒子
    drawSingleParticle(ctx, p, config, t, i);
  }

  if (imageElement && imageElement.complete && imageElement.naturalWidth > 0) {
    renderPhotoWithHalo(ctx, imageElement, config, cx, cy, width, t);
  } else {
    renderCustomTotem(ctx, config, cx, cy, t);
  }
}

export * from './particleShapes';
export * from './totemRenderers';
