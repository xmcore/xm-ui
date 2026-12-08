/**
 * BurstButton — 点击粒子爆裂 + 边框进度倒计时交互特效按钮
 * 沉淀自生态门户组件，零外部业务依赖，单文件严格 ≤ 300 行。
 */
import { createSignal, onCleanup, For, Show, type JSX } from 'solid-js';

export const BURST_DEFAULT_ICONS = [
  'i-carbon-store', 'i-carbon-restaurant', 'i-carbon-building', 'i-carbon-education',
  'i-carbon-car', 'i-carbon-policy', 'i-carbon-industry', 'i-carbon-shopping-bag',
  'i-carbon-camera', 'i-carbon-settings', 'i-carbon-plane', 'i-carbon-collaborate'
];

interface Particle {
  id: number;
  content: string;
  isUrl: boolean;
  isUno: boolean;
  color: string;
  x: number; y: number;
  vx: number; vy: number;
  rotation: number; vr: number;
  scale: number; opacity: number;
  life: number;
}

export interface BurstButtonProps {
  children: JSX.Element;
  href?: string;
  onClick?: () => void;
  onComplete?: () => void;
  class?: string;
  particles?: string[];
  count?: number;
  duration?: number;
  variant?: 'primary' | 'ghost';
  target?: string;
  themeColor?: string;
}

let pid = 0;

export function BurstButton(props: BurstButtonProps) {
  const [particles, setParticles] = createSignal<Particle[]>([]);
  const [bursting, setBursting] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  let animFrame: number | undefined;
  let navTimer: ReturnType<typeof setTimeout> | undefined;
  let progressFrame: number | undefined;
  let btnRef: HTMLAnchorElement | undefined;

  const isImageUrl = (s: string) =>
    s.startsWith('http') || s.startsWith('/') || s.startsWith('data:') || s.endsWith('.svg') || s.endsWith('.png');
  const isUnoCssIcon = (s: string) => s.startsWith('i-');
  const icons = () => props.particles || BURST_DEFAULT_ICONS;
  const count = () => {
    const base = props.count || 24;
    return (typeof window !== 'undefined' && window.innerWidth < 768) ? Math.min(base, 12) : base;
  };
  const duration = () => props.duration ?? 2000;

  const startProgress = () => {
    const start = performance.now();
    const dur = duration();
    const tick = () => {
      const p = Math.min(1, (performance.now() - start) / dur);
      setProgress(p);
      if (p < 1) progressFrame = requestAnimationFrame(tick);
    };
    progressFrame = requestAnimationFrame(tick);
  };

  const clearTimers = () => {
    if (animFrame) { cancelAnimationFrame(animFrame); animFrame = undefined; }
    if (navTimer) { clearTimeout(navTimer); navTimer = undefined; }
    if (progressFrame) { cancelAnimationFrame(progressFrame); progressFrame = undefined; }
  };

  const resetState = () => {
    clearTimers();
    setBursting(false);
    setProgress(0);
    setParticles([]);
  };

  const burst = (e: MouseEvent) => {
    if (!props.href && !props.onClick && !props.onComplete) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1) return;
    e.preventDefault();
    props.onClick?.();
    resetState();
    setBursting(true);
    startProgress();

    const dur = duration();
    navTimer = setTimeout(() => {
      resetState();
      if (props.onComplete) props.onComplete();
      else if (props.href && props.href !== '#') window.open(props.href, props.target || '_self');
    }, dur);

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const list = icons();
    const n = count();
    const colors = props.themeColor ? [props.themeColor, '#3b82f6', '#10b981', '#f59e0b'] : ['#3b82f6', '#0ea5e9', '#10b981', '#f59e0b'];

    const spawned: Particle[] = Array.from({ length: n }, (_, i) => {
      const content = list[i % list.length];
      const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
      const speed = 3 + Math.random() * 5;
      return {
        id: ++pid, content, isUrl: isImageUrl(content), isUno: isUnoCssIcon(content),
        color: colors[i % colors.length], x: cx, y: cy,
        vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2,
        rotation: Math.random() * 360, vr: (Math.random() - 0.5) * 10,
        scale: 0.7 + Math.random() * 0.5, opacity: 1, life: 0
      };
    });
    setParticles(spawned);

    const step = () => {
      let hasMore = false;
      setParticles(prev => {
        const next = prev
          .map(p => ({ ...p, x: p.x + p.vx, y: p.y + p.vy, vy: p.vy + 0.14, rotation: p.rotation + p.vr, life: p.life + 1, opacity: Math.max(0, 1 - p.life / 55) }))
          .filter(p => p.opacity > 0.02);
        hasMore = next.length > 0;
        return next;
      });
      if (hasMore) animFrame = requestAnimationFrame(step);
    };
    animFrame = requestAnimationFrame(step);
  };

  onCleanup(clearTimers);

  const arcPerimeter = () => {
    if (!btnRef) return { w: 160, h: 42, perimeter: 390 };
    const w = btnRef.offsetWidth + 4;
    const h = btnRef.offsetHeight + 4;
    const r = 10;
    return { w, h, perimeter: 2 * (w + h) - 8 * r + 2 * Math.PI * r };
  };

  return (
    <div class={`relative inline-flex ${props.class || ''}`}>
      <div class="pointer-events-none absolute inset-0 overflow-visible z-20">
        <For keyed={false} each={particles()}>
          {(p) => (
            <span
              class="absolute pointer-events-none select-none"
              style={{
                left: `${p().x}px`, top: `${p().y}px`,
                transform: `translate(-50%,-50%) rotate(${p().rotation}deg) scale(${p().scale})`,
                opacity: p().opacity, color: p().color
              }}
            >
              <Show when={!p().isUrl} fallback={<img src={p().content} class="w-4 h-4 object-contain" alt="" />}>
                <Show when={!p().isUno} fallback={<i class={`${p().content} block text-base`} />}>
                  {p().content}
                </Show>
              </Show>
            </span>
          )}
        </For>
      </div>

      <Show when={bursting()}>
        {(() => {
          const { w, h, perimeter } = arcPerimeter();
          const stroke = props.themeColor || 'var(--brand, #3b82f6)';
          return (
            <svg class="pointer-events-none absolute -inset-[2px] z-10" viewBox={`0 0 ${w} ${h}`} style={{ width: `${w}px`, height: `${h}px` }}>
              <rect
                x="1" y="1" width={w - 2} height={h - 2} rx="10" ry="10" fill="none"
                stroke={stroke} stroke-width="2"
                stroke-dasharray={`${perimeter}`}
                stroke-dashoffset={`${perimeter * (1 - progress())}`}
                stroke-linecap="round"
              />
            </svg>
          );
        })()}
      </Show>

      <a
        ref={btnRef}
        href={props.href || '#'}
        target={props.target}
        onClick={burst}
        class={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold !no-underline transition-all select-none cursor-pointer ${
          props.variant === 'ghost'
            ? 'bg-white !text-gray-800 border border-gray-200 hover:border-[var(--brand)] hover:!text-[var(--brand)]'
            : 'bg-[var(--brand,#3b82f6)] !text-white shadow-sm hover:opacity-90'
        }`}
        style={
          props.themeColor
            ? props.variant === 'ghost'
              ? { color: props.themeColor, 'border-color': props.themeColor }
              : { background: props.themeColor, 'border-color': props.themeColor, color: '#ffffff' }
            : undefined
        }
      >
        {props.children}
      </a>
    </div>
  );
}
