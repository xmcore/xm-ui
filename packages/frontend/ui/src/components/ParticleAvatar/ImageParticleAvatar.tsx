import { onSettled, onCleanup, createEffect, createSignal, createTrackedEffect } from 'solid-js';
import type { Particle, MouseState } from './types';
import { sampleImageToParticles } from './imageSampler';

export interface ImageParticleAvatarProps {
  /** 自拍照片 URL / Base64 / Blob 直链 */
  src: string;
  /** 尺寸 px，默认 120 */
  size?: number;
  /** 粒子点阵采样密度 (横向点数)，默认 36 */
  density?: number;
  /** 是否允许鼠标/触摸悬浮斥力交互，默认 true */
  interactive?: boolean;
  /** 外发光颜色，默认 '#38bdf8' */
  glowColor?: string;
  /** 外层样式类名 */
  class?: string;
  /** 点击回调 */
  onClick?: () => void;
}

export function ImageParticleAvatar(props: ImageParticleAvatarProps) {
  let canvasRef!: HTMLCanvasElement;
  let animationId = 0;
  let particles: Particle[] = [];
  const [loading, setLoading] = createSignal(true);

  const size = () => props.size || 120;
  const glow = () => props.glowColor || '#38bdf8';

  const mouse: MouseState = {
    x: 0,
    y: 0,
    active: false,
    down: false,
    lastX: 0,
    lastY: 0,
    speed: 0,
  };

  const loadAndSample = () => {
    if (!props.src) return;
    setLoading(true);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const s = size();
      particles = sampleImageToParticles(img, s, s, {
        density: props.density || (s <= 48 ? 24 : 36),
        particleSize: s <= 48 ? 1.8 : 2.4,
      });
      setLoading(false);
    };
    img.onerror = () => {
      setLoading(false);
    };
    img.src = props.src;
  };

  const renderLoop = (time: number) => {
    if (!canvasRef) return;
    const ctx = canvasRef.getContext('2d');
    if (!ctx) return;

    const s = size();
    const cx = s / 2;
    const cy = s / 2;
    const t = time * 0.001;

    ctx.clearRect(0, 0, s, s);

    // 1. 呼吸光晕（保持通透透明度，杜绝硬黑底色）
    const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, s * 0.48);
    bgGrad.addColorStop(0, 'rgba(0,0,0,0.02)');
    bgGrad.addColorStop(0.85, 'transparent');
    bgGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, s, s);

    // 2. 外层微弱发光脉冲光环
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.46, 0, Math.PI * 2);
    ctx.strokeStyle = glow();
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.25 + Math.sin(t * 2) * 0.1;
    ctx.stroke();
    ctx.restore();

    // 3. 逐个渲染像素点阵微粒
    const mouseRange = s * 0.36;
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // 微妙的心跳呼吸微动
      const breathe = Math.sin(t * 2 + p.pulseOffset) * 0.6;
      let targetX = p.baseX + (p.baseX - cx) * 0.015 * breathe;
      let targetY = p.baseY + (p.baseY - cy) * 0.015 * breathe;

      // 鼠标排斥流体动力学计算
      if (mouse.active && props.interactive !== false) {
        const dx = targetX - mouse.x;
        const dy = targetY - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < mouseRange && dist > 0) {
          const force = (1 - dist / mouseRange) * (mouse.down ? 48 : 28);
          targetX += (dx / dist) * force;
          targetY += (dy / dist) * force;
        }
      }

      // 弹性吸附力平滑回弹 (Spring Physics)
      p.vx = (p.vx + (targetX - p.x) * 0.14) * 0.78;
      p.vy = (p.vy + (targetY - p.y) * 0.14) * 0.78;
      p.x += p.vx;
      p.y += p.vy;

      // 渲染点阵发光微粒
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.6, p.size), 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.restore();
    }

    animationId = requestAnimationFrame(renderLoop);
  };

  onSettled(() => {
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const s = size();
    canvasRef.width = s * dpr;
    canvasRef.height = s * dpr;
    const ctx = canvasRef.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);

    loadAndSample();
    animationId = requestAnimationFrame(renderLoop);
  });

  createTrackedEffect(() => {
    void [props.src, props.size, props.density];
    loadAndSample();
  });

  onCleanup(() => {
    cancelAnimationFrame(animationId);
  });

  const handlePointerMove = (e: PointerEvent) => {
    if (props.interactive === false) return;
    const rect = canvasRef.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    mouse.active = true;
  };

  const handlePointerLeave = () => {
    mouse.active = false;
    mouse.down = false;
  };

  const handlePointerDown = () => {
    if (props.interactive === false) return;
    mouse.down = true;
  };

  const handlePointerUp = () => {
    mouse.down = false;
  };

  return (
    <div
      class={`relative inline-flex items-center justify-center rounded-full overflow-hidden select-none ${props.class || ''}`}
      style={{
        width: `${size()}px`,
        height: `${size()}px`,
        background: 'transparent',
      }}
      onClick={() => props.onClick?.()}
    >
      <canvas
        ref={canvasRef}
        class="w-full h-full cursor-pointer transition-opacity duration-300"
        style={{ opacity: loading() ? 0.3 : 1 }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      />
    </div>
  );
}
