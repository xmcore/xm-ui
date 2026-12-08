export interface WechatSessionItem {
  /** 唯一键（wxid / session_id） */
  id: string;
  /** 展示名 */
  name: string;
  /** 头像 URL（可空，由 avatarFallback 兜底） */
  avatar?: string;
  /** 末条预览文案 */
  lastMessage?: string;
  /** 右上角时间（已格式化，如「昨天」「19:10」） */
  lastTime?: string;
  /** 未读数；0/空不展示红点 */
  unreadCount?: number;
  /** 是否群聊（影响默认头像字） */
  isGroup?: boolean;
  /** 人工接管等角标点 */
  isTakeover?: boolean;
  /** 微信置顶（contact.flag & 0x800） */
  isPinned?: boolean;
  /** 消息免打扰 */
  isMuted?: boolean;
  /** 会话草稿 */
  draftText?: string;
  /** 群聊有人 @我 */
  hasMention?: boolean;
  /** 在线状态圆点 */
  isOnline?: boolean;
  /** 业务透传原对象 */
  raw?: unknown;
}

export interface WechatSessionListProps {
  sessions: (() => WechatSessionItem[]) | WechatSessionItem[];
  activeId?: string | null | (() => string | null);
  loading?: boolean | (() => boolean);
  emptyText?: string;
  emptySubtitle?: string;
  class?: string;
  /** 行点击 */
  onSelect?: (item: WechatSessionItem) => void;
  /** 头像失败/缺省时的 URL 工厂 */
  resolveAvatar?: (item: WechatSessionItem) => string | undefined;
  /** 顶部工具条插槽（搜索/刷新等由业务挂载） */
  header?: any;
  /** 底部工具条插槽 */
  footer?: any;
  /** 触底加载更多 */
  hasMore?: boolean | (() => boolean);
  loadingMore?: boolean | (() => boolean);
  onLoadMore?: () => void;
  /**
   * 折叠态下置顶区最多展示条数（对齐微信：超出收入「折叠置顶聊天」）
   * 默认 3；传 0 表示有置顶就折叠到仅显示折叠条
   */
  pinnedFoldThreshold?: number;
  /** localStorage 键，记住折叠展开态；空则不持久化 */
  pinnedFoldStorageKey?: string;
}
