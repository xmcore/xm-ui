import { createSignal, onSettled, Show, type JSX } from 'solid-js';

export interface WaxSealButtonProps {
  /** 封缄主文案 */
  label?: string;
  /** 蓄力中提示文案 */
  holdingLabel?: string;
  /** 已封缄状态文案 */
  sealedLabel?: string;
  /** 长按蓄力时长（毫秒），默认 900ms */
  holdMs?: number;
  /** 是否已完成封缄 */
  sealed?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否加载中 */
  loading?: boolean;
  /** 印章中心图标（UnoCSS 类名） */
  icon?: string;
  /** 蓄力完成回调 */
  onSeal?: () => void | Promise<void>;
  /** 点击已封缄态回调 */
  onClick?: () => void;
  /** 自定义附加类名 */
  class?: string;
  /** 自定义徽标内容 */
  badge?: JSX.Element;
}

/**
 * 仪式感火漆蓄力封缄按钮
 * 长按蓄力驱动环形进度条，蓄力满后触发封缄脉冲与回调；键盘 Enter/Space 同样支持无障碍触发。
 */
export function WaxSealButton(props: WaxSealButtonProps) {
  const [holding, setHolding] = createSignal(false);
  const [progress, setProgress] = createSignal(0);
  const [justSealed, setJustSealed] = createSignal(false);

  let rafId = 0;
  let holdStart = 0;
  let triggered = false;

  const duration = () => Math.max(300, props.holdMs ?? 900);
  const isDisabled = () => Boolean(props.disabled || props.loading);

  const stopHold = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    setHolding(false);
    if (!triggered) setProgress(0);
  };

  onSettled(() => {
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  });

  const completeSeal = async () => {
    triggered = true;
    setHolding(false);
    setProgress(100);
    setJustSealed(true);
    setTimeout(() => setJustSealed(false), 650);
    await props.onSeal?.();
  };

  const tick = (now: number) => {
    const pct = Math.min(100, ((now - holdStart) / duration()) * 100);
    setProgress(pct);
    if (pct >= 100) {
      void completeSeal();
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  const startHold = () => {
    if (isDisabled()) return;
    if (props.sealed) {
      props.onClick?.();
      return;
    }
    triggered = false;
    holdStart = performance.now();
    setHolding(true);
    setProgress(0);
    rafId = requestAnimationFrame(tick);
  };

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = () => circumference - (progress() / 100) * circumference;

  const statusText = () => {
    if (props.loading) return '封缄中...';
    if (props.sealed) return props.sealedLabel ?? '已火漆封缄';
    if (holding()) return props.holdingLabel ?? '持续按住注入心意...';
    return props.label ?? '长按火漆封缄';
  };

  return (
    <div class={['inline-flex flex-col items-center gap-2 select-none', props.class]}>
      <div
        role="button"
        tabIndex={isDisabled() ? -1 : 0}
        aria-label={statusText()}
        aria-disabled={isDisabled()}
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (!isDisabled()) {
              if (props.sealed) props.onClick?.();
              else void completeSeal();
            }
          }
        }}
        class={[
          'relative w-20 h-20 rounded-full flex items-center justify-center transition-transform duration-200 outline-none',
          isDisabled() ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95',
          justSealed() ? 'scale-105' : 'hover:scale-102',
        ]}
      >
        {/* 外圈蓄力进度环 */}
        <svg class="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 80 80">
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="rgba(var(--brand-rgb), 0.16)"
            stroke-width="3"
          />
          <circle
            cx="40"
            cy="40"
            r={radius}
            fill="none"
            stroke="var(--brand)"
            stroke-width="3.5"
            stroke-linecap="round"
            stroke-dasharray={`${circumference}`}
            stroke-dashoffset={`${props.sealed ? 0 : dashOffset()}`}
            class="transition-[stroke-dashoffset] duration-75"
          />
        </svg>

        {/* 火漆实体印章芯 */}
        <div
          class={[
            'w-15 h-15 rounded-full flex items-center justify-center shadow-sm transition-all duration-200 border',
            props.sealed || holding()
              ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
              : 'bg-[var(--brand-10)] text-[var(--brand)] border-[rgba(var(--brand-rgb),0.3)]',
          ]}
        >
          <Show
            when={!props.loading}
            fallback={<span class="i-carbon-circle-dash animate-spin text-xl" />}
          >
            <span class={[props.icon ?? 'i-ri-mail-lock-line', 'text-2xl']} />
          </Show>
        </div>

        <Show when={props.badge}>
          <div class="absolute -top-1 -right-1">{props.badge}</div>
        </Show>
      </div>

      <span class="text-xs font-medium text-gray-600">{statusText()}</span>
    </div>
  );
}
