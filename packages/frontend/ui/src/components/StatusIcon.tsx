import { JSX, merge, Show } from '../utils/solidCompat';
export interface StatusIconProps {
  /** 状态：激活/成功(打勾) 或 未激活/失败(打叉) */
  status: 'active' | 'inactive';
  /** 主题色 */
  theme?: 'brand' | 'amber' | 'emerald' | 'slate' | 'danger';
  /** 尺寸 */
  size?: 'sm' | 'md' | 'lg';
  /** 自定义外层 Class */
  class?: string;
  /** 自定义 Icon Class 替换默认的 check/close */
  iconClass?: string;
}

/**
 * 微状态圆环图标 (Status Icon)
 * 用于功能特性对比、权限列表、状态标记等需求，内置柔和背景与一致的图标尺寸。
 */
export function StatusIcon(props: StatusIconProps) {
  const merged = merge({ theme: 'brand', size: 'sm' }, props);

  const themeClasses = () => {
    switch (merged.theme) {
      case 'amber': return 'bg-[rgba(245,158,11,0.2)] text-amber-500';
      case 'emerald': return 'bg-[rgba(16,185,129,0.1)] text-emerald-500';
      case 'danger': return 'bg-[rgba(239,68,68,0.1)] text-red-500';
      case 'brand':
      default:
        return 'bg-[var(--brand-20)] text-[var(--brand)]';
    }
  };

  // 对于未激活/失败的状态，统一降级为克制的灰色，除非后续有极特殊的红色需求
  const finalThemeClasses = merged.status === 'inactive' ? 'bg-slate-100 text-slate-300' : themeClasses();

  return (
    <div class={`rounded-full flex items-center justify-center flex-shrink-0 ${merged.size === 'sm' ? 'w-[18px] h-[18px]' : merged.size === 'md' ? 'w-5 h-5' : 'w-6 h-6'} ${finalThemeClasses} ${merged.class || ''}`}>
      <Show when={merged.status === 'active'}>
        <i class={`${merged.iconClass || 'i-carbon-checkmark'} block text-[10px]`} />
      </Show>
      <Show when={merged.status === 'inactive'}>
        <i class={`${merged.iconClass || 'i-carbon-close'} block text-[10px]`} />
      </Show>
    </div>
  );
}
