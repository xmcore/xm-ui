import { Component, Show } from 'solid-js';
import { UserOnlineStatus, USER_PRESENCE_CONFIG } from './types';

export interface UserPresenceBadgeProps {
  status?: UserOnlineStatus | string | null;
  /** 尺寸: sm (6px), md (8px), lg (10px) */
  size?: 'sm' | 'md' | 'lg';
  /** 是否在在线时开启脉冲动画，默认 true */
  pulse?: boolean;
  /** 自定义 class */
  class?: string;
}

const SIZE_CLASSES = {
  sm: 'w-1.5 h-1.5',
  md: 'w-2 h-2',
  lg: 'w-2.5 h-2.5',
};

/**
 * 通用用户在线状态圆点指示器 / 头像右下角 Badge
 */
export const UserPresenceBadge: Component<UserPresenceBadgeProps> = (props) => {
  const normalizedStatus = (): UserOnlineStatus => {
    const s = props.status as UserOnlineStatus;
    if (s && USER_PRESENCE_CONFIG[s]) return s;
    return 'offline';
  };

  const config = () => USER_PRESENCE_CONFIG[normalizedStatus()];
  const sizeCls = () => SIZE_CLASSES[props.size || 'md'];
  const showPulse = () => (props.pulse ?? true) && normalizedStatus() === 'online';

  return (
    <span class={`relative inline-flex items-center justify-center shrink-0 ${props.class || ''}`}>
      <Show when={showPulse()}>
        <span
          class={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${config().pingDotClass || config().dotClass}`}
        />
      </Show>
      <span
        class={`relative inline-flex rounded-full ${sizeCls()} ${config().dotClass}`}
      />
    </span>
  );
};
