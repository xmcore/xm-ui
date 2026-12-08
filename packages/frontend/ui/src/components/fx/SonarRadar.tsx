import { onSettled, Show } from 'solid-js';

export interface SonarRadarProps {
  /** 可选底部展示文案 */
  text?: string;
  /** 旋转一周耗时 (秒)，默认 4 */
  rotationPeriod?: number;
}

interface Blip {
  distance: number; // 0~1
  angle: number; // 0~2PI
  alpha: number;
  ripple: number;
}

function resolveBrandColors(el: Element): { primary: string; rgb: string } {
  if (typeof window === 'undefined') {
    return { primary: '#0ea5e9', rgb: '14, 165, 233' };
  }
  const style = getComputedStyle(el);
  const primary = style.getPropertyValue('--brand').trim() || '#0ea5e9';
  const rgbRaw = style.getPropertyValue('--brand-rgb').trim();
  if (rgbRaw) return { primary, rgb: rgbRaw };

  const hex = primary.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hex) {
    const full =
      hex[1].length === 3
        ? hex[1].split('').map((c) => c + c).join('')
        : hex[1];
    const n = parseInt(full, 16);
    return { primary, rgb: `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}` };
  }
  return { primary, rgb: '14, 165, 233' };
}

/**
 * SonarRadar — 纯净主题色声呐雷达扫描动效组件
 */
export function SonarRadar(props: SonarRadarProps) {
  let canvasRef: HTMLCanvasElement | undefined;
  let animId: number | null = null;

  onSettled(() => {
    if (!canvasRef || typeof window === 'undefined') return;
    const canvas = canvasRef;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let cx = 0;
    let cy = 0;
    let radius = 80;

    const syncSize = () => {
      const box = canvas.parentElement;
      width = canvas.width = box?.clientWidth || 300;
      height = canvas.height = box?.clientHeight || 240;
      cx = width / 2;
      cy = height / 2;
      radius = Math.max(40, Math.min(width, height) * 0.42);
    };
    syncSize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', syncSize);

    const blips: Blip[] = [
      { distance: 0.36, angle: 1.15, alpha: 0, ripple: 0 },
      { distance: 0.64, angle: 2.75, alpha: 0, ripple: 0 },
      { distance: 0.80, angle: 4.35, alpha: 0, ripple: 0 },
      { distance: 0.48, angle: 5.45, alpha: 0, ripple: 0 },
      { distance: 0.72, angle: 0.42, alpha: 0, ripple: 0 },
    ];

    let currentAngle = -Math.PI / 2;

    const draw = () => {
      animId = requestAnimationFrame(draw);
      const theme = resolveBrandColors(canvas);
      const periodSec = Math.max(1, Number(props.rotationPeriod) || 4);
      const rotSpeed = (Math.PI * 2) / (periodSec * 60);

      ctx.clearRect(0, 0, width, height);

      // 1. 同心圆雷达网格 + 中心淡主题微光
      const coreGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      coreGlow.addColorStop(0, `rgba(${theme.rgb}, 0.08)`);
      coreGlow.addColorStop(1, `rgba(${theme.rgb}, 0.01)`);
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = coreGlow;
      ctx.fill();

      ctx.strokeStyle = `rgba(${theme.rgb}, 0.22)`;
      ctx.lineWidth = 1;
      for (let r = 1; r <= 4; r++) {
        ctx.beginPath();
        ctx.arc(cx, cy, (radius / 4) * r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 2. 十字准线与 12 等分外圈刻度
      ctx.strokeStyle = `rgba(${theme.rgb}, 0.16)`;
      ctx.beginPath();
      ctx.moveTo(cx - radius, cy);
      ctx.lineTo(cx + radius, cy);
      ctx.moveTo(cx, cy - radius);
      ctx.lineTo(cx, cy + radius);
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const inner = i % 3 === 0 ? radius - 6 : radius - 3;
        ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
        ctx.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      }
      ctx.stroke();

      // 3. 扫描射线与扇形渐变余晖
      currentAngle = (currentAngle + rotSpeed) % (Math.PI * 2);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, currentAngle - 0.65, currentAngle, false);
      ctx.closePath();
      const sweepGradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      sweepGradient.addColorStop(0, `rgba(${theme.rgb}, 0.32)`);
      sweepGradient.addColorStop(1, `rgba(${theme.rgb}, 0.03)`);
      ctx.fillStyle = sweepGradient;
      ctx.fill();

      ctx.beginPath();
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 2;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(currentAngle) * radius, cy + Math.sin(currentAngle) * radius);
      ctx.stroke();
      ctx.restore();

      // 4. 中心发射极圆点
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = theme.primary;
      ctx.fill();

      // 5. 主题色回波脉冲点与扩散涟漪
      for (const b of blips) {
        const diff = Math.abs(((currentAngle - b.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        if (diff < 0.07) {
          b.alpha = 1.0;
          b.ripple = 0;
        } else {
          b.alpha = Math.max(0, b.alpha - 0.008);
          b.ripple = Math.min(1, b.ripple + 0.018);
        }

        if (b.alpha > 0.04) {
          const bx = cx + Math.cos(b.angle) * (b.distance * radius);
          const by = cy + Math.sin(b.angle) * (b.distance * radius);

          // 脉冲扩散外环
          if (b.ripple < 1) {
            ctx.beginPath();
            ctx.arc(bx, by, 4 + b.ripple * 11, 0, Math.PI * 2);
            ctx.strokeStyle = `rgba(${theme.rgb}, ${(1 - b.ripple) * b.alpha * 0.7})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }

          // 回波亮点
          ctx.beginPath();
          ctx.arc(bx, by, 3.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${theme.rgb}, ${b.alpha})`;
          ctx.fill();
        }
      }
    };

    animId = requestAnimationFrame(draw);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
    };
  });

  return (
    <div class="relative w-full h-full bg-[#f8fafc] overflow-hidden select-none">
      <canvas ref={canvasRef} class="absolute inset-0 w-full h-full block" />
      <Show when={props.text}>
        <div class="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white border border-[rgba(var(--brand-rgb),0.25)] shadow-xs pointer-events-none z-10">
          <span class="text-xs font-mono font-medium text-[var(--brand)] whitespace-nowrap">
            {props.text}
          </span>
        </div>
      </Show>
    </div>
  );
}
