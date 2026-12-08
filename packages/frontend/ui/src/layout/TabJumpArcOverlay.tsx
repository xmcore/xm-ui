import { createEffect, createSignal, onSettled, Portal, Show, type JSX } from '../utils/solidCompat';
import { xmZVar } from '@xmcore/tokens';

export type TabJumpEffectMode = 'random' | 'meteor' | 'liquid' | 'particle' | 'bounce';
export type ConcreteTabJumpEffect = Exclude<TabJumpEffectMode, 'random'>;

export interface TabJumpArcTrigger {
  id: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  power: number;
  mode?: ConcreteTabJumpEffect;
}

export interface TabJumpArcOverlayProps {
  trigger: TabJumpArcTrigger | null;
  effectMode?: TabJumpEffectMode;
  onComplete?: (id: number) => void;
}

const EFFECTS: ConcreteTabJumpEffect[] = ['meteor', 'liquid', 'particle', 'bounce'];

function resolveBrandRgb(): string {
  if (typeof window === 'undefined') return '47, 126, 246';
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--brand-rgb').trim();
  return raw || '47, 126, 246';
}

function quadPoint(
  t: number,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number
): [number, number] {
  const mt = 1 - t;
  return [
    mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
    mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
  ];
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * TabJumpArcOverlay — 全生态移动端底部导航弧形跃迁随机特效叠加层
 *
 * 零 Three.js 依赖，纯 2D Canvas 60fps 绘制四种随机特效（meteor / liquid / particle / bounce），
 * 随上拉力度 power 动态缩放弧线高度与粒子/波纹强度，自动响应 prefers-reduced-motion。
 */
export function TabJumpArcOverlay(props: TabJumpArcOverlayProps): JSX.Element {
  let canvasRef: HTMLCanvasElement | undefined;
  const [active, setActive] = createSignal(false);
  let rafId = 0;

  onSettled(() => () => cancelAnimationFrame(rafId));

  createEffect(
    () => props.trigger,
    (trig) => {
      cancelAnimationFrame(rafId);
      if (!trig || typeof window === 'undefined') {
        setActive(false);
        return;
      }
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
        props.onComplete?.(trig.id);
        return;
      }

      const mode: ConcreteTabJumpEffect =
        trig.mode ??
        (props.effectMode && props.effectMode !== 'random'
          ? props.effectMode
          : EFFECTS[Math.floor(Math.random() * EFFECTS.length)]);

      const power = Math.min(1.6, Math.max(0.5, trig.power || 1));
      const rgb = resolveBrandRgb();
      const cx = (trig.fromX + trig.toX) / 2;
      const cy = Math.min(trig.fromY, trig.toY) - (44 + 42 * power);
      const duration = 380 + 70 * power;
      const particles = Array.from({ length: Math.round(10 + 6 * power) }, (_, i) => ({
        offset: (i / 14 - 0.5) * 28 * power,
        lag: (i % 5) * 0.045,
        size: 2 + (i % 3) * 1.1,
      }));

      setActive(true);
      const start = performance.now();

      const draw = (now: number) => {
        const canvas = canvasRef;
        if (!canvas) return;
        const dpr = window.devicePixelRatio || 1;
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
        }
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const rawT = Math.min(1, (now - start) / duration);
        const t = easeOutCubic(rawT);
        const fade = rawT > 0.78 ? (1 - rawT) / 0.22 : 1;
        const [px, py] = quadPoint(t, trig.fromX, trig.fromY, cx, cy, trig.toX, trig.toY);

        if (mode === 'meteor') {
          ctx.beginPath();
          for (let s = Math.max(0, t - 0.28); s <= t; s += 0.02) {
            const [sx, sy] = quadPoint(s, trig.fromX, trig.fromY, cx, cy, trig.toX, trig.toY);
            if (s === Math.max(0, t - 0.28)) ctx.moveTo(sx, sy);
            else ctx.lineTo(sx, sy);
          }
          ctx.strokeStyle = `rgba(${rgb}, ${0.75 * fade})`;
          ctx.lineWidth = 3 * power;
          ctx.lineCap = 'round';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(px, py, 5.5 * power, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${fade})`;
          ctx.fill();
        } else if (mode === 'liquid') {
          for (let i = 0; i < 4; i++) {
            const st = Math.max(0, t - i * 0.055);
            const [lx, ly] = quadPoint(st, trig.fromX, trig.fromY, cx, cy, trig.toX, trig.toY);
            ctx.beginPath();
            ctx.arc(lx, ly, (7 - i * 1.4) * power, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${(0.85 - i * 0.16) * fade})`;
            ctx.fill();
          }
        } else if (mode === 'particle') {
          for (const p of particles) {
            const pt = Math.min(1, Math.max(0, t - p.lag));
            const [bx, by] = quadPoint(pt, trig.fromX, trig.fromY, cx, cy, trig.toX, trig.toY);
            const spread = Math.sin(pt * Math.PI) * p.offset;
            ctx.beginPath();
            ctx.arc(bx + spread * 0.4, by + spread, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${0.88 * fade})`;
            ctx.fill();
          }
        } else {
          // bounce: 弹性弦弧线 + 落点涟漪
          const vib = Math.sin(rawT * Math.PI * 4) * (1 - rawT) * 14 * power;
          ctx.beginPath();
          ctx.moveTo(trig.fromX, trig.fromY);
          ctx.quadraticCurveTo(cx, cy + vib, trig.toX, trig.toY);
          ctx.strokeStyle = `rgba(${rgb}, ${0.5 * fade})`;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(px, py, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${rgb}, ${fade})`;
          ctx.fill();
        }

        if (rawT > 0.7) {
          const rProg = (rawT - 0.7) / 0.3;
          ctx.beginPath();
          ctx.arc(trig.toX, trig.toY, 6 + 18 * rProg * power, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${rgb}, ${0.6 * (1 - rProg)})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        if (rawT < 1) {
          rafId = requestAnimationFrame(draw);
        } else {
          ctx.clearRect(0, 0, w, h);
          setActive(false);
          props.onComplete?.(trig.id);
        }
      };

      rafId = requestAnimationFrame(draw);
    }
  );

  return (
    <Show when={active()}>
      <Portal>
        <canvas
          ref={canvasRef}
          class="fixed inset-0 w-full h-full pointer-events-none"
          style={{ 'z-index': xmZVar('toast') }}
        />
      </Portal>
    </Show>
  );
}

export default TabJumpArcOverlay;
