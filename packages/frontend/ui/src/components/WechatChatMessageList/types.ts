export type WechatChatMessageType =
  | 'text'
  | 'image'
  | 'file'
  | 'voice'
  | 'video'
  | 'call'
  | 'money'
  | 'system';

export interface WechatChatAuditMeta {
  /** 操作行为标签，如："群聊自动回复"、"私聊自动回复"、"人工发送"、"加好友" */
  actionLabel?: string;
  /** 风险等级：normal 正常，low 低风险，medium 中风险，high 高风险 */
  riskLevel?: 'normal' | 'low' | 'medium' | 'high' | string;
  /** 席位执行 IP */
  ip?: string;
  /** 席位执行设备名称 */
  device?: string;
  /** 链路追溯 Trace ID */
  traceId?: string;
  /** 补充详情 */
  detailText?: string;
}

/** 命中知识摘要（WS / 消息列表只下发前几条） */
export interface WechatCitationSummary {
  /** 知识条目 ID（自进化知识为数字 ID） */
  entryId?: number;
  /** 相似度分数 0-1 */
  score?: number;
  /** 召回排名，从 1 开始 */
  rank?: number;
  /** 命中问题 */
  question?: string;
  /** 答案摘要 */
  answerExcerpt?: string;
  /** 引用类型：hit 命中 / near_miss 近似未命中 */
  kind?: string;
}

export interface WechatChatMessageItem {
  id?: string | number;
  content: string;
  senderName?: string;
  senderAvatar?: string;
  /** 兼容旧字段，等同 senderAvatar */
  avatar?: string;
  isSelf?: boolean;
  time?: string;
  /** 兼容旧字段：秒/毫秒时间戳或已格式化时间串 */
  timestamp?: string | number;
  /** 消息 create_time（秒），供可视区懒物化封面 */
  capturedAt?: number;
  /** 当前会话 talker / chatroom id */
  sessionWxid?: string;
  /** 当前登录微信账号 id */
  accountId?: string;
  isRevoked?: boolean;
  type?: WechatChatMessageType;
  fileInfo?: {
    name: string;
    size?: string;
    ext?: string;
  };
  auditMeta?: WechatChatAuditMeta;
  /** 是否高亮聚焦定位该消息 */
  highlight?: boolean;
  /** 纯文本气泡内就地改字，不另起表单 */
  editable?: boolean;
  onContentChange?: (value: string) => void;
  /** 进入编辑前量到的气泡宽度，锁住换行 */
  editWidth?: number;
  /** 进入编辑前量到的气泡高度，避免一编辑就变高 */
  editHeight?: number;
  /** 进入编辑时把光标放进这条气泡 */
  editFocus?: boolean;
  /** 气泡外侧的 AI 润色。确认后由业务调用模型 */
  onPolish?: () => void;
  polishLoading?: boolean;
  /** 自动回复发送状态：sending / success / failed / skipped（不传则不渲染状态图标） */
  status?: string;
  /** 失败原因等补充说明，用于重试二次确认 */
  detail?: string;
  /** 回复溯源 trace_id，存在时展示溯源入口 */
  traceId?: string;
  /** 是否为机器人/AI 自动回复（为 true 时强制展示溯源图标） */
  isBotReply?: boolean;
  /** 命中知识摘要 */
  citations?: WechatCitationSummary[];
  /** 命中知识总条数 */
  citationTotal?: number;
  /** 是否命中知识库；未知时留空，不猜测 */
  citationMatched?: boolean;
  /** 失败重试中 */
  retrying?: boolean;
  /** 打开回复溯源弹窗 */
  onOpenTrace?: () => void;
  /** 失败重试（按原回复正文重发） */
  onRetry?: () => void;
  /** 己方消息是否已读 */
  isRead?: boolean;
}

export interface WechatChatMessageListProps {
  messages: (() => WechatChatMessageItem[]) | WechatChatMessageItem[];
  loading?: (() => boolean) | boolean;
  /** 顶部更早历史是否还有更多 */
  hasMore?: (() => boolean) | boolean;
  /** 顶部更早历史加载中状态 */
  loadingMore?: (() => boolean) | boolean;
  /** 顶部加载更早历史回调 */
  onLoadMore?: () => void;
  /** 底部后续更新消息是否还有更多 */
  hasMoreLater?: (() => boolean) | boolean;
  /** 底部后续更新消息加载中状态 */
  loadingMoreLater?: (() => boolean) | boolean;
  /** 底部加载后续更新消息回调 */
  onLoadMoreLater?: () => void;
  emptyText?: string;
  class?: string;
  onImageClick?: (url: string) => void;
  onFileClick?: (file: { name: string; url?: string }) => void;
  compact?: boolean;
  selfName?: string;
  /** 目标聚焦消息 ID，自动滚动定位 */
  targetId?: string | number;
  /** 会话标识（切换会话时自动重置滚动条到底部最新消息） */
  sessionId?: string | number;
  /** 短对话（练习、预览）关掉顶部「更早历史」提示。默认展示。 */
  showHistoryHint?: boolean;
  /** 气泡溯源入口（统一透传，单条消息的 onOpenTrace 优先） */
  onOpenTrace?: (message: WechatChatMessageItem) => void;
  /** 气泡失败重试（统一透传，单条消息的 onRetry 优先） */
  onRetry?: (message: WechatChatMessageItem) => void;
  /** 多选模式开关 */
  selectable?: boolean;
  /** 已选消息 ID 列表 */
  selectedIds?: (string | number)[];
  /** 多选切换回调 */
  onToggleSelect?: (message: WechatChatMessageItem) => void;
  /** 气泡快捷操作回调（复制/引用/转发/收藏/撤回/删除/转文字/翻译/多选） */
  onContextAction?: (
    action: 'copy' | 'quote' | 'forward' | 'favorite' | 'recall' | 'delete' | 'transcribe' | 'translate' | 'multiSelect',
    message: WechatChatMessageItem,
  ) => void;
}
