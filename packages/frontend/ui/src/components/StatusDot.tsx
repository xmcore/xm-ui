import { Show } from '../utils/solidCompat';
export interface StatusDotProps {
  /** 状态类型：'success' (绿色监控中/在线), 'processing' (蓝色处理中), 'warning' (橙色警告), 'error' (红色错误/阻断), 'offline' (灰色空闲/离线), 'brand' (产品品牌主题色) */
  state: 'success' | 'processing' | 'warning' | 'error' | 'offline' | 'brand';
  /** 是否开启双层呼吸脉冲扩散动画，默认 success 和 processing 状态下自动开启 */
  pulse?: boolean;
  /** 状态点尺寸，默认 sm (8px) */
  size?: 'sm' | 'md' | 'lg';
  /** 自定义 class */
  class?: string;
  /** 自定义标题/悬浮提示 */
  title?: string;
}

/**
 * 全局状态呼吸指示灯组件 (Status Dot)
 * 支持多色视觉状态及精美的双层呼吸脉冲发光动效。
 */
export function StatusDot(props: StatusDotProps) {
  const sizeClass = () => {
    switch (props.size) {
      case 'md': return 'h-2.5 w-2.5';
      case 'lg': return 'h-3.5 w-3.5';
      case 'sm':
      default:
        return 'h-2 w-2';
    }
  };

  const colorClass = () => {
    switch (props.state) {
      case 'success': return 'bg-emerald-500';
      case 'processing': return 'bg-blue-500';
      case 'warning': return 'bg-orange-500';
      case 'error': return 'bg-red-500';
      case 'brand': return 'bg-[var(--brand)]';
      case 'offline':
      default:
        return 'bg-slate-400';
    }
  };

  const shouldPulse = () => props.pulse ?? (props.state === 'success' || props.state === 'processing' || props.state === 'brand');

  return (
    <div class={`relative flex shrink-0 ${sizeClass()} ${props.class || ''} select-none`} title={props.title}>
      <Show when={shouldPulse()}>
        <span class={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${colorClass()}`} />
      </Show>
      <span class={`relative inline-flex rounded-full h-full w-full ${colorClass()}`} />
    </div>
  );
}
