/**
 * PulseActionButton — 音乐产品沉淀 · 声波心律脉冲交互按钮
 * 提炼自 xm-music 的心动星轨（heart-cardiac-pulse）、声学雷达（radar-ripple-wave）、
 * 均衡器律动（eq-pulse）与黑胶旋转光环（vinyl-rotate），提供统一纯净浅色与品牌令牌化实现。
 * 遵循 SolidJS 2.0 规范与单文件 ≤ 300 行死锁红线。
 */
import { createSignal, onCleanup, Show, type JSX } from 'solid-js';

export type PulseActionEffect = 'cardiac' | 'equalizer' | 'radar' | 'vinyl';

export interface PulseActionButtonProps {
  /** 按钮文案 */
  label?: string;
  /** 动效变体：cardiac（心律脉冲）| equalizer（均衡器声浪）| radar（雷达波纹）| vinyl（黑胶旋动） */
  effect?: PulseActionEffect;
  /** 是否处于激活态 */
  active?: boolean;
  /** 图标类名（如 i-carbon-favorite-filled、i-carbon-music） */
  icon?: string;
  /** 可选数字角标/计数 */
  count?: number | string;
  /** 尺寸，默认 sm */
  size?: 'sm' | 'md' | 'lg';
  /** 自定义主题色，默认使用 var(--brand) */
  themeColor?: string;
  /** 点击回调 */
  onClick?: (e: MouseEvent) => void;
  /** 禁用状态 */
  disabled?: boolean;
  /** 自定义类名 */
  class?: string;
  /** 自定义内容 */
  children?: JSX.Element;
}

export function PulseActionButton(props: PulseActionButtonProps) {
  const [rippleKey, setRippleKey] = createSignal(0);
  let rippleTimer: ReturnType<typeof setTimeout> | undefined;

  onCleanup(() => {
    if (rippleTimer !== undefined) clearTimeout(rippleTimer);
  });

  const effect = () => props.effect ?? 'cardiac';
  const accent = () => props.themeColor || 'var(--brand)';

  const sizeClass = () => {
    const s = props.size ?? 'sm';
    if (s === 'lg') return 'h-9 px-3.5 text-sm gap-2 rounded-xl';
    if (s === 'md') return 'h-8 px-3 text-xs gap-1.5 rounded-lg';
    return 'h-7 px-2.5 text-xs gap-1.5 rounded-full';
  };

  const handleClick = (e: MouseEvent) => {
    if (props.disabled) return;
    setRippleKey((k) => k + 1);
    if (rippleTimer !== undefined) clearTimeout(rippleTimer);
    rippleTimer = setTimeout(() => setRippleKey(0), 650);
    props.onClick?.(e);
  };

  const defaultIcon = () => {
    if (props.icon) return props.icon;
    switch (effect()) {
      case 'cardiac':
        return props.active ? 'i-carbon-favorite-filled' : 'i-carbon-favorite';
      case 'equalizer':
        return 'i-carbon-volume-up';
      case 'radar':
        return 'i-carbon-radio';
      case 'vinyl':
        return 'i-lucide-disc';
    }
  };

  return (
    <button
      type="button"
      disabled={props.disabled}
      onClick={handleClick}
      class={[
        'xm-pulse-action-btn group relative inline-flex items-center justify-center font-medium select-none cursor-pointer overflow-visible transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed border',
        sizeClass(),
        props.active
          ? 'text-white font-semibold shadow-sm'
          : 'bg-white text-gray-700 border-gray-200 hover:border-[var(--xm-pulse-accent)] hover:text-[var(--xm-pulse-accent)]',
        props.class || '',
      ]}
      style={{
        '--xm-pulse-accent': accent(),
        'background-color': props.active ? accent() : undefined,
        'border-color': props.active ? accent() : undefined,
      }}
    >
      <style>{`
        @keyframes xm-cardiac-beat {
          0%, 100% { transform: scale(1); }
          14% { transform: scale(1.26); }
          28% { transform: scale(0.95); }
          42% { transform: scale(1.14); }
          70% { transform: scale(1); }
        }
        @keyframes xm-eq-bar {
          0%, 100% { transform: scaleY(0.32); opacity: 0.72; }
          50% { transform: scaleY(1); opacity: 1; }
        }
        @keyframes xm-radar-wave {
          0% { transform: scale(0.88); opacity: 0.55; }
          100% { transform: scale(1.42); opacity: 0; }
        }
        @keyframes xm-vinyl-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .xm-pulse-cardiac-active {
          animation: xm-cardiac-beat 1.45s cubic-bezier(0.25, 1, 0.5, 1) infinite;
        }
        .xm-pulse-vinyl-active {
          animation: xm-vinyl-spin 2.4s linear infinite;
        }
        .xm-pulse-action-btn:hover .xm-pulse-vinyl-idle {
          animation: xm-vinyl-spin 3.2s linear infinite;
        }
        .xm-eq-bar {
          transform-origin: bottom;
          animation: xm-eq-bar 0.85s ease-in-out infinite;
        }
        .xm-eq-bar-2 { animation-duration: 0.65s; animation-delay: 0.14s; }
        .xm-eq-bar-3 { animation-duration: 0.95s; animation-delay: 0.28s; }
        .xm-eq-bar-4 { animation-duration: 0.72s; animation-delay: 0.08s; }
        .xm-radar-ring {
          animation: xm-radar-wave 1.5s cubic-bezier(0.16, 1, 0.3, 1) infinite;
        }
        .xm-click-shock {
          animation: xm-radar-wave 0.58s ease-out forwards;
        }
      `}</style>

      {/* 激活态雷达扩散波纹 */}
      <Show when={effect() === 'radar' && props.active}>
        <span
          class="xm-radar-ring absolute inset-0 rounded-[inherit] border-2 pointer-events-none"
          style={{ 'border-color': accent() }}
        />
      </Show>

      {/* 点击瞬时冲击波纹 */}
      <Show when={rippleKey() > 0}>
        <span
          class="xm-click-shock absolute inset-0 rounded-[inherit] border-2 pointer-events-none"
          style={{ 'border-color': accent() }}
        />
      </Show>

      {/* 左侧动态图标或均衡器晶柱 */}
      <Show
        when={effect() === 'equalizer'}
        fallback={
          <span
            class={[
              defaultIcon(),
              'text-sm shrink-0 transition-transform duration-200',
              {
                'xm-pulse-cardiac-active': effect() === 'cardiac' && props.active,
                'xm-pulse-vinyl-active': effect() === 'vinyl' && props.active,
                'xm-pulse-vinyl-idle': effect() === 'vinyl' && !props.active,
              },
            ]}
          />
        }
      >
        <span class="inline-flex items-end gap-[2px] h-3.5 w-3.5 justify-center shrink-0">
          <span class={['w-[2px] h-full rounded-full bg-current', { 'xm-eq-bar': props.active, 'h-1.5 opacity-60': !props.active }]} />
          <span class={['w-[2px] h-full rounded-full bg-current', { 'xm-eq-bar xm-eq-bar-2': props.active, 'h-2.5 opacity-80': !props.active }]} />
          <span class={['w-[2px] h-full rounded-full bg-current', { 'xm-eq-bar xm-eq-bar-3': props.active, 'h-2 opacity-70': !props.active }]} />
          <span class={['w-[2px] h-full rounded-full bg-current', { 'xm-eq-bar xm-eq-bar-4': props.active, 'h-1 opacity-55': !props.active }]} />
        </span>
      </Show>

      <Show when={props.children ?? props.label}>
        <span class="truncate">{props.children ?? props.label}</span>
      </Show>

      <Show when={props.count !== undefined && props.count !== ''}>
        <span
          class={[
            'text-[10px] font-mono px-1.5 py-0.2 rounded-full leading-tight',
            props.active ? 'bg-[rgba(255,255,255,0.22)] text-white' : 'bg-gray-100 text-gray-500',
          ]}
        >
          {props.count}
        </span>
      </Show>
    </button>
  );
}

export default PulseActionButton;
