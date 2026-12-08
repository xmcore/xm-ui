import { Component, Show } from 'solid-js';
import { UserOnlineStatus, USER_PRESENCE_CONFIG, formatPresenceRelativeTime } from './types';
import { UserPresenceBadge } from './UserPresenceBadge';

export interface UserPresenceTagProps {
  status?: UserOnlineStatus | string | null;
  /** 自定义状态说明文字，如 "开会中" */
  customStatus?: string | null;
  /** 在线 WebSocket 终端连接数，如大于 1 时显示 "N端" */
  onlineWsCount?: number | null;
  /** 最后活跃时间 ISO 字符串，离线时展示相对时间 */
  lastActiveAt?: string | null;
  /** 是否隐藏文字仅展示微标签 */
  compact?: boolean;
  /** 是否显示相对时间 (默认离线时显示) */
  showRelativeTime?: boolean;
  /** 自定义 class */
  class?: string;
}

/**
 * 通用用户在线状态胶囊标签 (Tag)
 * 适用于全生态用户列表、个人主页卡片、聊天会话头部
 */
export const UserPresenceTag: Component<UserPresenceTagProps> = (props) => {
  const normalizedStatus = (): UserOnlineStatus => {
    const s = props.status as UserOnlineStatus;
    if (s && USER_PRESENCE_CONFIG[s]) return s;
    return 'offline';
  };

  const config = () => USER_PRESENCE_CONFIG[normalizedStatus()];

  const statusText = () => {
    if (props.customStatus?.trim()) {
      return props.customStatus.trim();
    }
    return config().label;
  };

  const shouldShowRelativeTime = () => {
    if (props.showRelativeTime !== undefined) return props.showRelativeTime;
    return normalizedStatus() === 'offline' && Boolean(props.lastActiveAt);
  };

  return (
    <div
      class={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border transition-colors select-none ${config().tagClass} ${props.class || ''}`}
      title={props.lastActiveAt ? `最后活跃: ${new Date(props.lastActiveAt).toLocaleString()}` : undefined}
    >
      <UserPresenceBadge
        status={normalizedStatus()}
        size="sm"
        pulse={normalizedStatus() === 'online'}
      />
      <Show when={!props.compact}>
        <span class="tracking-tight">{statusText()}</span>

        {/* 多端在线标识 */}
        <Show when={normalizedStatus() === 'online' && (props.onlineWsCount ?? 0) > 1}>
          <span class="px-1 py-0.2 rounded text-[10px] font-semibold bg-emerald-600 text-white leading-none">
            {props.onlineWsCount}端
          </span>
        </Show>

        {/* 离线相对活跃时间 */}
        <Show when={shouldShowRelativeTime()}>
          <span class="text-[10px] opacity-75 font-normal ml-0.5">
            ({formatPresenceRelativeTime(props.lastActiveAt)})
          </span>
        </Show>
      </Show>
    </div>
  );
};
