/**
 * 星图 CSS 远景装饰 — 漂浮光斑 / 缓扫光束 / 闪烁锚点（无毛玻璃）
 */

import type { JSX } from '@solidjs/web';
export interface StarMapSpaceBackdropProps {
  class?: string
  style?: JSX.CSSProperties
}

export function StarMapSpaceBackdrop(props: StarMapSpaceBackdropProps) {
  return (
    <div
      class={['absolute inset-0 overflow-hidden pointer-events-none', props.class]
        .filter(Boolean)
        .join(' ')}
      style={props.style}
      aria-hidden="true"
    >
      {/* 浅空基调 + 品牌晕光 */}
      <div
        class="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 65% 50% at 52% 46%, rgba(var(--brand-rgb),0.16) 0%, transparent 58%), radial-gradient(ellipse 90% 75% at 50% 100%, #e8f4fc 0%, #f1f5f9 42%, #f9fafb 100%)',
        }}
      />

      {/* 极淡六边形暗示网 */}
      <div
        class="absolute inset-0 opacity-[0.22]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)',
          backgroundSize: '28px 28px',
          maskImage: 'radial-gradient(ellipse 70% 65% at 50% 48%, black 15%, transparent 72%)',
        }}
      />

      {/* 漂浮光斑 */}
      <div
        class="absolute w-[42%] h-[42%] rounded-full opacity-70 animate-[starmap-drift_18s_ease-in-out_infinite]"
        style={{
          left: '8%',
          top: '12%',
          background: 'radial-gradient(circle, rgba(var(--brand-rgb),0.18) 0%, transparent 70%)',
        }}
      />
      <div
        class="absolute w-[36%] h-[36%] rounded-full opacity-60 animate-[starmap-drift_22s_ease-in-out_infinite_reverse]"
        style={{
          right: '6%',
          bottom: '18%',
          background: 'radial-gradient(circle, rgba(56,189,248,0.14) 0%, transparent 68%)',
        }}
      />

      {/* 缓扫对角光束 */}
      <div
        class="absolute inset-[-20%] opacity-[0.14] animate-[starmap-sweep_14s_linear_infinite]"
        style={{
          background:
            'linear-gradient(115deg, transparent 40%, rgba(var(--brand-rgb),0.35) 50%, transparent 60%)',
        }}
      />

      {/* 闪烁装饰锚点 */}
      <span
        class="absolute w-1.5 h-1.5 rounded-full bg-[var(--brand)] animate-[starmap-twinkle_3.2s_ease-in-out_infinite]"
        style={{ left: '18%', top: '28%', 'box-shadow': '0 0 10px rgba(var(--brand-rgb),0.55)' }}
      />
      <span
        class="absolute w-1 h-1 rounded-full bg-[var(--brand)] opacity-80 animate-[starmap-twinkle_4.1s_ease-in-out_infinite_0.6s]"
        style={{ right: '22%', top: '22%', 'box-shadow': '0 0 8px rgba(var(--brand-rgb),0.45)' }}
      />
      <span
        class="absolute w-1 h-1 rounded-full bg-[var(--brand)] animate-[starmap-twinkle_2.8s_ease-in-out_infinite_1.2s]"
        style={{ left: '72%', bottom: '30%', 'box-shadow': '0 0 8px rgba(var(--brand-rgb),0.45)' }}
      />
      <span
        class="absolute w-1.5 h-1.5 rounded-full bg-[rgba(148,163,184,0.8)] animate-[starmap-twinkle_3.6s_ease-in-out_infinite_0.4s]"
        style={{ left: '30%', bottom: '24%' }}
      />

      <style>{`
        @keyframes starmap-drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          50% { transform: translate(3%, -4%) scale(1.08); }
        }
        @keyframes starmap-sweep {
          0% { transform: translateX(-18%) rotate(0deg); }
          100% { transform: translateX(18%) rotate(0deg); }
        }
        @keyframes starmap-twinkle {
          0%, 100% { opacity: 0.25; transform: scale(0.85); }
          50% { opacity: 1; transform: scale(1.25); }
        }
      `}</style>
    </div>
  )
}
