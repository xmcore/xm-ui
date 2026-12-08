import type { AvatarConfig, Particle, ParticleShape } from './types';

export function drawSingleParticle(
  ctx: CanvasRenderingContext2D,
  p: Particle,
  config: AvatarConfig,
  t: number,
  idx: number
) {
  const pRadius = p.size * (0.8 + Math.sin(t * 3 + p.pulseOffset) * 0.25);
  const alpha = p.alpha * (0.7 + Math.sin(t * 2 + idx) * 0.3);
  const shape: ParticleShape = p.shape || config.particleShape || 'circle';

  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.rot) ctx.rotate(p.rot);
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;
  ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));
  ctx.shadowColor = p.color;
  ctx.shadowBlur = config.glowIntensity || 8;

  switch (shape) {
    case 'star': {
      // 四角微芒
      const rOuter = Math.max(1, pRadius * 1.6);
      const rInner = rOuter * 0.35;
      ctx.beginPath();
      for (let s = 0; s < 4; s++) {
        const aOuter = (s * Math.PI) / 2;
        const aInner = aOuter + Math.PI / 4;
        ctx.lineTo(Math.cos(aOuter) * rOuter, Math.sin(aOuter) * rOuter);
        ctx.lineTo(Math.cos(aInner) * rInner, Math.sin(aInner) * rInner);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'diamond': {
      // 菱形晶核
      const d = Math.max(1, pRadius * 1.4);
      ctx.beginPath();
      ctx.moveTo(0, -d);
      ctx.lineTo(d * 0.65, 0);
      ctx.lineTo(0, d);
      ctx.lineTo(-d * 0.65, 0);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'ring': {
      // 拓扑微环
      const rRing = Math.max(1, pRadius * 1.2);
      ctx.beginPath();
      ctx.arc(0, 0, rRing, 0, Math.PI * 2);
      ctx.lineWidth = Math.max(0.8, pRadius * 0.5);
      ctx.stroke();
      break;
    }
    case 'triangle': {
      // 等离子三角
      const tr = Math.max(1, pRadius * 1.3);
      ctx.beginPath();
      ctx.moveTo(0, -tr);
      ctx.lineTo(tr * 0.866, tr * 0.5);
      ctx.lineTo(-tr * 0.866, tr * 0.5);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'bubble': {
      // 晶莹微泡
      const rBubble = Math.max(1, pRadius * 1.2);
      ctx.beginPath();
      ctx.arc(0, 0, rBubble, 0, Math.PI * 2);
      ctx.globalAlpha = alpha * 0.5;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      // 高光微点
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-rBubble * 0.35, -rBubble * 0.35, rBubble * 0.25, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'meteor': {
      // 拖尾流星条
      const l = Math.max(3, pRadius * 3.2);
      ctx.lineWidth = Math.max(0.8, pRadius * 0.6);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(l, 0);
      ctx.stroke();
      break;
    }
    case 'pixel': {
      // 赛博方块
      const s = Math.max(1, pRadius * 1.6);
      ctx.fillRect(-s / 2, -s / 2, s, s);
      break;
    }
    case 'leaf': {
      // 禅意飞叶 / 锦鳞
      const lr = Math.max(1.5, pRadius * 1.5);
      ctx.beginPath();
      ctx.ellipse(0, 0, lr, lr * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'circle':
    default: {
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(0.5, pRadius), 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}
