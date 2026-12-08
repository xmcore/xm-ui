import { Component } from 'solid-js';
import type { JSX } from '@solidjs/web';

export interface KeyBadgeProps {
  /** 显示的键名，如 'Ctrl', 'Alt', 'Shift', 'S', 'P', 'Enter' */
  keyName: string;
  /** 可选的副标题或助记提示 */
  hint?: string;
  /** 尺寸预设，默认 sm */
  size?: 'xs' | 'sm' | 'md' | 'lg';
  /** 视觉变体 */
  variant?: 'default' | 'primary' | 'brand';
  /** 自定义类名 */
  class?: string;
  /** 点击回调 */
  onClick?: () => void;
}

export const KeyBadge: Component<KeyBadgeProps> = (props) => {
  const sizeClasses = () => {
    switch (props.size) {
      case 'xs':
        return 'px-1.5 py-0.5 text-[10px] min-w-[18px] h-[18px]';
      case 'md':
        return 'px-2.5 py-1 text-xs min-w-[28px] h-[28px]';
      case 'lg':
        return 'px-3 py-1.5 text-sm min-w-[36px] h-[36px]';
      case 'sm':
      default:
        return 'px-2 py-0.5 text-[11px] min-w-[22px] h-[22px]';
    }
  };

  const variantClasses = () => {
    switch (props.variant) {
      case 'brand':
      case 'primary':
        return 'bg-[var(--brand-10)] text-[var(--brand)] border-[rgba(var(--brand-rgb),0.3)] border-b-[rgba(var(--brand-rgb),0.6)] shadow-sm';
      case 'default':
      default:
        return 'bg-[#ffffff] text-[#374151] border-[#d1d5db] border-b-[#9ca3af] shadow-[0_1px_2px_rgba(0,0,0,0.06)]';
    }
  };

  return (
    <kbd
      class={[
        'inline-flex items-center justify-center font-mono font-semibold rounded',
        'border border-b-2 select-none transition-all duration-75 active:translate-y-[1px] active:border-b',
        sizeClasses(),
        variantClasses(),
        props.class || '',
      ].filter(Boolean).join(' ')}
      onClick={props.onClick}
      title={props.hint || props.keyName}
    >
      <span>{props.keyName}</span>
      {props.hint && (
        <span class="ml-1 text-[9px] opacity-75 font-normal">({props.hint})</span>
      )}
    </kbd>
  );
};
