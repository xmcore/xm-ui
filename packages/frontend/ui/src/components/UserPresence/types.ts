/**
 * 用户在线态势类型与配置规范
 * 沉淀至 @xmcore/ui 供全生态 100+ 产品复用
 */

export type UserOnlineStatus = 'online' | 'away' | 'busy' | 'offline';

export interface UserPresenceConfigItem {
  key: UserOnlineStatus;
  label: string;
  dotClass: string;
  tagClass: string;
  badgeClass: string;
  pingDotClass?: string;
}

export const USER_PRESENCE_CONFIG: Record<UserOnlineStatus, UserPresenceConfigItem> = {
  online: {
    key: 'online',
    label: '在线',
    dotClass: 'bg-emerald-500',
    tagClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
    badgeClass: 'bg-emerald-500 border-white dark:border-neutral-900',
    pingDotClass: 'bg-emerald-400',
  },
  away: {
    key: 'away',
    label: '离开',
    dotClass: 'bg-amber-500',
    tagClass: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
    badgeClass: 'bg-amber-500 border-white dark:border-neutral-900',
  },
  busy: {
    key: 'busy',
    label: '忙碌',
    dotClass: 'bg-rose-500',
    tagClass: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-800',
    badgeClass: 'bg-rose-500 border-white dark:border-neutral-900',
  },
  offline: {
    key: 'offline',
    label: '离线',
    dotClass: 'bg-neutral-400',
    tagClass: 'bg-neutral-100 text-neutral-600 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700',
    badgeClass: 'bg-neutral-400 border-white dark:border-neutral-900',
  },
};

/**
 * 相对活跃时间计算函数（如：刚刚活跃、5分钟前活跃、3天前等）
 */
export function formatPresenceRelativeTime(dateStr?: string | null): string {
  if (!dateStr) return '从未活跃';
  const time = new Date(dateStr).getTime();
  if (isNaN(time)) return '未知';
  const diffSec = Math.floor((Date.now() - time) / 1000);
  if (diffSec < 60) return '刚刚活跃';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}分钟前`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}小时前`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay}天前`;
  return new Date(dateStr).toISOString().slice(0, 10);
}
