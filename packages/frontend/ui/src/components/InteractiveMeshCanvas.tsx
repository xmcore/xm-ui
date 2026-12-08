/**
 * InteractiveMeshCanvas.tsx — 全生态统一交互式极光引力场点阵画布
 * 
 * 沉淀自极光加速核心能力：
 * 1. 物理 Lerp 双星引力球跟随，营造深邃呼吸感；
 * 2. 交互式纳米弹性点阵，鼠标靠近产生弹力排斥与点亮涟漪；
 * 3. 动态星尘微粒爆发与扩散，支持品牌主题色动态注入。
 * 
 * 遵循星码行空全生态铁律 35：单文件严格 ≤ 300 行。
 */
import { Component, onSettled } from 'solid-js';

interface Stardust {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
}

interface WaveRipple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export interface InteractiveMeshCanvasProps {
  status?: string;
  brandRgb?: string; // 如 "16, 185, 129"
  secondaryRgb?: string; // 如 "6, 182, 212"
  class?: string;
}

export const InteractiveMeshCanvas: Component<InteractiveMeshCanvasProps> = (props) => {
  let canvasRef: HTMLCanvasElement | undefined;
  let animId: number = 0;

  const mouse = { x: -1000, y: -1000, active: false, speed: 0 };
  const lastMouse = { x: -1000, y: -1000 };

  const orb1 = { x: 0, y: 0 };
  const orb2 = { x: 0, y: 0 };

  const stardusts: Stardust[] = [];
  const ripples: WaveRipple[] = [];

  const handleMouseMove = (e: MouseEvent) => {
    if (!canvasRef) return;
    const rect = canvasRef.getBoundingClientRect();
    const curX = e.clientX - rect.left;
    const curY = e.clientY - rect.top;

    if (lastMouse.x !== -1000) {
      const dx = curX - lastMouse.x;
      const dy = curY - lastMouse.y;
      mouse.speed = Math.hypot(dx, dy);

      if (mouse.speed > 8 && stardusts.length < 35) {
        const count = Math.min(3, Math.floor(mouse.speed / 12));
        const brand = props.brandRgb || '16, 185, 129';
        const second = props.secondaryRgb || '6, 182, 212';
        const colors = [`rgb(${brand})`, `rgb(${second})`, 'rgba(52, 211, 153, 0.8)'];

        for (let i = 0; i < count; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = (Math.random() * 1.5 + 0.5) * (mouse.speed / 20);
          stardusts.push({
            x: curX + (Math.random() - 0.5) * 10,
            y: curY + (Math.random() - 0.5) * 10,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            size: Math.random() * 2 + 1,
            alpha: 0.8,
            life: 0,
            maxLife: Math.random() * 25 + 20,
            color: colors[Math.floor(Math.random() * colors.length)],
          });
        }
      }
    }

    lastMouse.x = curX;
    lastMouse.y = curY;
    mouse.x = curX;
    mouse.y = curY;
    mouse.active = true;
  };

  const handleMouseDown = (e: MouseEvent) => {
    if (!canvasRef) return;
    const rect = canvasRef.getBoundingClientRect();
    ripples.push({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      radius: 5,
      maxRadius: 180,
      alpha: 0.45,
    });
  };

  const handleMouseLeave = () => {
    mouse.active = false;
    mouse.speed = 0;
  };

  onSettled(() => {
    const canvas = canvasRef;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      if (orb1.x === 0) {
        orb1.x = width / 2;
        orb1.y = height / 2;
        orb2.x = width / 2;
        orb2.y = height / 2;
      }
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseleave', handleMouseLeave);

    let time = 0;

    const render = () => {
      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      const targetX = mouse.active ? mouse.x : width / 2 + Math.sin(time * 0.8) * 120;
      const targetY = mouse.active ? mouse.y : height / 2 + Math.cos(time * 0.8) * 80;

      orb1.x += (targetX - orb1.x) * 0.08;
      orb1.y += (targetY - orb1.y) * 0.08;

      const orbitAngle = time * 1.2;
      const orbitRadius = 60 + Math.sin(time) * 20;
      const orb2TargetX = orb1.x + Math.cos(orbitAngle) * orbitRadius;
      const orb2TargetY = orb1.y + Math.sin(orbitAngle) * orbitRadius;
      orb2.x += (orb2TargetX - orb2.x) * 0.04;
      orb2.y += (orb2TargetY - orb2.y) * 0.04;

      const isConn = props.status === 'connected';
      const brand = props.brandRgb || '16, 185, 129';
      const second = props.secondaryRgb || '6, 182, 212';

      // 1. 极光主次光斑渐变
      const grad1 = ctx.createRadialGradient(orb1.x, orb1.y, 0, orb1.x, orb1.y, isConn ? 260 : 200);
      grad1.addColorStop(0, `rgba(${brand}, ${isConn ? '0.16' : '0.09'})`);
      grad1.addColorStop(0.5, `rgba(${brand}, 0.04)`);
      grad1.addColorStop(1, `rgba(${brand}, 0)`);
      ctx.fillStyle = grad1;
      ctx.beginPath();
      ctx.arc(orb1.x, orb1.y, isConn ? 260 : 200, 0, Math.PI * 2);
      ctx.fill();

      const grad2 = ctx.createRadialGradient(orb2.x, orb2.y, 0, orb2.x, orb2.y, 220);
      grad2.addColorStop(0, `rgba(${second}, 0.11)`);
      grad2.addColorStop(0.6, `rgba(${second}, 0.03)`);
      grad2.addColorStop(1, `rgba(${second}, 0)`);
      ctx.fillStyle = grad2;
      ctx.beginPath();
      ctx.arc(orb2.x, orb2.y, 220, 0, Math.PI * 2);
      ctx.fill();

      // 2. 交互式弹性点阵
      const gap = 38;
      const repelDist = 130;

      for (let x = gap / 2; x < width; x += gap) {
        for (let y = gap / 2; y < height; y += gap) {
          let drawX = x;
          let drawY = y;
          let dotAlpha = 0.20;
          let dotRadius = 1.1;

          if (mouse.active) {
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const dist = Math.hypot(dx, dy);

            if (dist < repelDist && dist > 0) {
              const factor = (1 - dist / repelDist);
              const angle = Math.atan2(dy, dx);
              drawX += Math.cos(angle) * factor * 14;
              drawY += Math.sin(angle) * factor * 14;
              dotAlpha = 0.20 + factor * 0.65;
              dotRadius = 1.1 + factor * 1.8;
            }
          }

          ctx.fillStyle = `rgba(156, 163, 175, ${dotAlpha})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, dotRadius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. 点击扩散水波涟漪
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rip = ripples[i];
        rip.radius += 3.8;
        rip.alpha *= 0.94;

        ctx.strokeStyle = `rgba(${brand}, ${rip.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.stroke();

        if (rip.alpha < 0.01 || rip.radius > rip.maxRadius) {
          ripples.splice(i, 1);
        }
      }

      // 4. 游动星尘微粒更新
      for (let i = stardusts.length - 1; i >= 0; i--) {
        const star = stardusts[i];
        star.x += star.vx;
        star.y += star.vy;
        star.vx *= 0.96;
        star.vy *= 0.96;
        star.life++;

        const progress = star.life / star.maxLife;
        const currentAlpha = star.alpha * (1 - progress);

        ctx.fillStyle = star.color;
        ctx.globalAlpha = currentAlpha;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        if (star.life >= star.maxLife) {
          stardusts.splice(i, 1);
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  });

  return (
    <div class={`absolute inset-0 pointer-events-none overflow-hidden z-0 select-none ${props.class || ''}`}>
      <canvas
        ref={canvasRef}
        class="w-full h-full block"
        style={{ 'will-change': 'transform' }}
      />
    </div>
  );
};
