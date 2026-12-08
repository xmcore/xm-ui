/**
 * 流光画卷 - 浩瀚宇宙银河、恒星与流星雨渲染器
 */
import { GalaxyBackgroundType } from './types';

interface Star {
  x: number;
  y: number;
  z: number; // 0.5 ~ 3.5 深度
  size: number;
  color: string;
  twinklePhase: number;
  twinkleSpeed: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  opacity: number;
  decay: number;
}

export class StarfieldRenderer {
  private stars: Star[] = [];
  private shootingStars: ShootingStar[] = [];
  private nextMeteorTime = 0;

  constructor(count = 480) {
    this.initStars(count);
  }

  public initStars(count: number, w = 1920, h = 1080) {
    this.stars = [];
    const colors = ['#ffffff', '#bae6fd', '#e0e7ff', '#fef08a', '#fbcfe8', '#fed7aa'];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.5 + Math.random() * 3.0,
        size: 0.8 + Math.random() * 2.2,
        color: colors[Math.floor(Math.random() * colors.length)],
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleSpeed: 0.02 + Math.random() * 0.04,
      });
    }
  }

  public render(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    bgType: GalaxyBackgroundType,
    parallaxX: number,
    parallaxY: number,
    time: number
  ) {
    // 1. 绘制宇宙深空天穹底色与星云弥漫
    this.drawNebulaBackground(ctx, w, h, bgType);

    // 2. 绘制分层视差恒星微颤
    this.drawStars(ctx, w, h, parallaxX, parallaxY, time);

    // 3. 动态流星雨
    this.updateAndDrawMeteors(ctx, w, h, time);
  }

  private drawNebulaBackground(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    bgType: GalaxyBackgroundType
  ) {
    let topColor = '#030712';
    let centerColor = '#0b1329';
    let glowColor1 = 'rgba(59, 130, 246, 0.16)';
    let glowColor2 = 'rgba(147, 51, 234, 0.12)';

    if (bgType === 'aurora_nebula') {
      topColor = '#020617';
      centerColor = '#0a1e2b';
      glowColor1 = 'rgba(16, 185, 129, 0.18)'; // 极光翠绿
      glowColor2 = 'rgba(6, 182, 212, 0.15)';  // 青色
    } else if (bgType === 'cyber_abyss') {
      topColor = '#05020c';
      centerColor = '#180728';
      glowColor1 = 'rgba(236, 72, 153, 0.18)'; // 霓虹粉
      glowColor2 = 'rgba(124, 58, 237, 0.18)'; // 赛博紫
    }

    // 主暗夜底色
    ctx.fillStyle = topColor;
    ctx.fillRect(0, 0, w, h);

    // 弥漫星云光晕 1
    const grad1 = ctx.createRadialGradient(w * 0.35, h * 0.4, 80, w * 0.35, h * 0.4, w * 0.65);
    grad1.addColorStop(0, glowColor1);
    grad1.addColorStop(0.6, centerColor);
    grad1.addColorStop(1, 'transparent');
    ctx.fillStyle = grad1;
    ctx.fillRect(0, 0, w, h);

    // 弥漫星云光晕 2
    const grad2 = ctx.createRadialGradient(w * 0.75, h * 0.65, 50, w * 0.75, h * 0.65, w * 0.5);
    grad2.addColorStop(0, glowColor2);
    grad2.addColorStop(1, 'transparent');
    ctx.fillStyle = grad2;
    ctx.fillRect(0, 0, w, h);
  }

  private drawStars(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    px: number,
    py: number,
    time: number
  ) {
    for (const star of this.stars) {
      // 深度视差位移：z 越大位移越明显
      const sx = (star.x + px * star.z * 15 + w) % w;
      const sy = (star.y + py * star.z * 15 + h) % h;

      // 闪烁亮度
      const alpha = 0.35 + 0.65 * Math.sin(time * star.twinkleSpeed + star.twinklePhase);
      ctx.globalAlpha = Math.max(0.1, Math.min(1.0, alpha));
      ctx.fillStyle = star.color;

      ctx.beginPath();
      ctx.arc(sx, sy, star.size, 0, Math.PI * 2);
      ctx.fill();

      // 特大恒星十字十字衍射光芒
      if (star.size > 2.2 && alpha > 0.8) {
        ctx.strokeStyle = star.color;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy);
        ctx.lineTo(sx + 4, sy);
        ctx.moveTo(sx, sy - 4);
        ctx.lineTo(sx, sy + 4);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1.0;
  }

  private updateAndDrawMeteors(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    time: number
  ) {
    // 随机产生流星
    if (time > this.nextMeteorTime && this.shootingStars.length < 3) {
      const startX = Math.random() * w * 0.8;
      const startY = Math.random() * h * 0.4;
      const speed = 14 + Math.random() * 8;
      const angle = (Math.PI / 4) + (Math.random() - 0.5) * 0.2; // 45度角向下划过

      this.shootingStars.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        length: 90 + Math.random() * 60,
        opacity: 0.95,
        decay: 0.015 + Math.random() * 0.01,
      });

      this.nextMeteorTime = time + 140 + Math.random() * 220; // 约 2~4 秒一颗
    }

    // 渲染与推进
    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const m = this.shootingStars[i];
      m.x += m.vx;
      m.y += m.vy;
      m.opacity -= m.decay;

      if (m.opacity <= 0 || m.x > w + 200 || m.y > h + 200) {
        this.shootingStars.splice(i, 1);
        continue;
      }

      const tailX = m.x - (m.vx / (Math.hypot(m.vx, m.vy) || 1)) * m.length;
      const tailY = m.y - (m.vy / (Math.hypot(m.vx, m.vy) || 1)) * m.length;

      const grad = ctx.createLinearGradient(tailX, tailY, m.x, m.y);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.7, `rgba(186, 230, 253, ${m.opacity * 0.5})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${m.opacity})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(m.x, m.y);
      ctx.stroke();

      // 流星头部光点
      ctx.fillStyle = `rgba(255, 255, 255, ${m.opacity})`;
      ctx.beginPath();
      ctx.arc(m.x, m.y, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}
