export type NotificationCategory = 'all' | 'alert' | 'system' | 'business' | 'log';

export type NotificationSeverity = 'info' | 'warning' | 'error' | 'critical' | 'success';

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory | string;
  severity?: NotificationSeverity;
  is_read: boolean;
  created_at: string;
  action_url?: string;
  source?: string;
  app_key?: string;
  meta?: Record<string, unknown>;
}

export interface NotificationBellProps {
  /** 手动控制的未读数，未传入时若 enableAutoFetch 为 true 则自动请求 */
  unreadCount?: number;
  /** 是否开启自动未读轮询与同步，默认 true */
  enableAutoFetch?: boolean;
  /** 轮询间隔毫秒数，默认 15000 (15秒) */
  pollInterval?: number;
  /** 自定义拉取 API Base，如 '/api/notifications' */
  apiBase?: string;
  /** 点击消息条目导航跳转时的回调 */
  onNavigate?: (url: string) => void;
  /** 点击单条消息标记已读回调 */
  onMarkRead?: (id: string) => void;
  /** 一键全部已读回调 */
  onMarkAllRead?: () => void;
  /** 清除/归档消息回调 */
  onArchive?: (id: string) => void;
  /** 弹出面板对齐方向 */
  placement?: 'bottomRight' | 'bottomLeft';
  /** 尺寸统一默认为 sm */
  size?: 'sm' | 'xs';
  /** 额外样式类名 */
  class?: string;
  /** 外部直接注入的消息列表（若不走内置 API） */
  messages?: NotificationItem[];
}

export interface NotificationCenterProps {
  /** 消息列表 */
  messages: NotificationItem[];
  /** 当前激活的分类 tab */
  activeCategory?: string;
  /** 加载中状态 */
  loading?: boolean;
  /** 切换分类 tab 回调 */
  onCategoryChange?: (category: string) => void;
  /** 点击单条消息 */
  onItemClick?: (item: NotificationItem) => void;
  /** 标记单条已读 */
  onMarkRead?: (id: string) => void;
  /** 标记全部已读 */
  onMarkAllRead?: () => void;
  /** 清除/归档全部 */
  onArchiveAll?: () => void;
  /** 清除单条 */
  onArchive?: (id: string) => void;
  /** 面板最大高度样式 */
  maxHeight?: string;
  /** 是否展示头部（全部已读、清空等操作栏） */
  showHeader?: boolean;
  /** 自定义空状态文案 */
  emptyText?: string;
}
