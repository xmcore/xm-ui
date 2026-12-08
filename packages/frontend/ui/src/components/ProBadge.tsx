import { JSX, Show } from '../utils/solidCompat';

export interface ProBadgeProps extends JSX.HTMLAttributes<HTMLSpanElement> {
  /** 尺寸：xs (16px), sm (20px), md (24px) */
  size?: 'xs' | 'sm' | 'md';
  /** 自定义徽标文案，默认 "PRO" */
  text?: string;
  /** 是否展示皇冠徽标图标，默认 true */
  showIcon?: boolean;
  /** 视觉变体：subtle (淡金通透) | solid (轻奢金底) | glow (微光高亮) */
  variant?: 'subtle' | 'solid' | 'glow';
  /** 附加样式类 */
  class?: string;
}

/**
 * 🌟 ProBadge — 全生态标准专业版/特权功能轻奢徽标
 * 遵从星码浅色科技风设计语言，零 Emoji，微动效
 */
export function ProBadge(props: ProBadgeProps) {
  const size = () => props.size || 'sm';
  const variant = () => props.variant || 'subtle';
  const text = () => props.text || 'PRO';
  const showIcon = () => props.showIcon !== false;

  const sizeCls = () => {
    switch (size()) {
      case 'xs':
        return 'h-4 px-1 text-[9px] gap-0.5';
      case 'md':
        return 'h-6 px-2 text-xs gap-1.5';
      case 'sm':
      default:
        return 'h-5 px-1.5 text-[10px] gap-1';
    }
  };

  const variantCls = () => {
    switch (variant()) {
      case 'solid':
        return 'bg-gradient-to-r from-[#fffbeb] via-[#fef3c7] to-[#fde68a] text-[#92400e] border border-[rgba(252,211,77,0.8)] shadow-xs';
      case 'glow':
        return 'bg-[#fffbeb] text-[#92400e] border border-[#fcd34d] shadow-[0_0_8px_rgba(245,158,11,0.2)]';
      case 'subtle':
      default:
        return 'bg-[rgba(245,158,11,0.1)] text-[#b45309] border border-[rgba(245,158,11,0.3)]';
    }
  };

  return (
    <span
      class={`inline-flex items-center justify-center font-mono font-bold tracking-wider rounded uppercase select-none transition-all ${sizeCls()} ${variantCls()} ${props.class || ''}`}
      title={props.title || '专业版订阅专属特权'}
    >
      <Show when={showIcon()}>
        <span class="i-ri-vip-crown-fill shrink-0 text-[1.1em] text-amber-500" />
      </Show>
      <span>{text()}</span>
    </span>
  );
}
