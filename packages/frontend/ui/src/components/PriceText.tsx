import { JSX, merge, Show } from '../utils/solidCompat';
export interface PriceTextProps {
  /** 金额数字 */
  value: number | string;
  /** 周期，例如 '/ 月' */
  duration?: string;
  /** 金额前的货币符号 */
  currency?: string;
  size?: 'sm' | 'md' | 'lg';
  class?: string;
}

export function PriceText(props: PriceTextProps) {
  const merged = merge({ currency: '¥', size: 'lg' }, props);

  const valueSize = () => {
    switch(merged.size) {
      case 'sm': return 'text-2xl font-black tracking-tight';
      case 'md': return 'text-3xl font-black tracking-tight';
      case 'lg': return 'text-4xl font-black tracking-tight';
    }
  };

  const auxSize = () => {
    switch(merged.size) {
      case 'sm': return 'text-[10px]';
      case 'md': return 'text-[11px]';
      case 'lg': return 'text-xs';
    }
  };

  return (
    <div class={`flex items-baseline gap-1.5 ${merged.class || ''}`}>
      <span class={`${auxSize()} text-[var(--text-primary)] font-bold`}>{merged.currency}</span>
      <span class={`${valueSize()} text-[var(--text-primary)]`}>
        {merged.value}
      </span>
      <Show when={merged.duration}>
        <span class={`${auxSize()} text-[var(--text-muted)] font-bold`}>
          {merged.duration}
        </span>
      </Show>
    </div>
  );
}
