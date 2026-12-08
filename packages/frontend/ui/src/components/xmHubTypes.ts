import type { JSX } from '../utils/solidCompat';

export type XmHubVipTier = 'basic' | 'pro' | 'flagship' | 'addon';

export interface XmHubItem {
  /** 唯一标识符 */
  id: string;
  /** 4字规范名称（或业务规范标题） */
  name: string;
  /** 路由目标路径 */
  path: string;
  /** UnoCSS 图标类名，例如 i-carbon-screen */
  icon: string;
  /** 一句话业务描述 */
  desc: string;
  /** 所属分类 ID，对应 XmHubCategory.id */
  category: string;
  /** VIP 等级限制 */
  vipTier?: XmHubVipTier;
  /** 显式排序权重/序号（越小越靠前，同级优先） */
  order?: number;
  /** 右上角特有角标，如“高频”、“防封”、“多智能体” */
  tag?: string;
  /** 状态文案，如“运行中”、“待配置” */
  status?: string;
  /** 状态样式颜色，如 emerald、amber、rose */
  statusColor?: string;
  /** 自定义卡片背景渐变 class */
  accentGradient?: string;
  /** 自定义图标颜色与背景 class */
  iconColor?: string;
  /** 权限标识（可选） */
  permission?: string;
  /** 自定义扩展数据 */
  extra?: any;
}

export interface XmHubCategory {
  /** 分类唯一键 */
  id: string;
  /** 分类中文名称 */
  name: string;
  /** 分类副标题或说明 */
  subtitle?: string;
  /** 分类图标类名 */
  icon?: string;
  /** 分类徽章文本（如果不传，自动计算包含项数量） */
  badge?: string;
}

export type XmHubViewMode = 'card' | 'compact' | 'list';

export interface XmHubCardProps {
  item: XmHubItem;
  onClick?: (item: XmHubItem, e: MouseEvent) => void;
  class?: string;
  showPath?: boolean;
  /** 是否展示功能特性首标签（紧凑小卡模式下默认隐藏以留出标题空间，标准卡片与精简列表默认展示） */
  showTag?: boolean;
  renderBadge?: (tier?: XmHubVipTier) => JSX.Element;
  /** 是否允许拖拽卡片（排序或拖至左侧菜单固定为快捷方式），默认 true */
  draggable?: boolean;
  isDragging?: boolean;
  itemProps?: any;
  handleProps?: any;
  onMoveToPosition?: (id: string, targetPosition: number) => void;
  onMoveToTop?: (id: string) => void;
  onMoveToBottom?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  currentPosition?: number;
  totalItems?: number;
  /** 拖拽悬浮提示文案，默认“按住排序 · 拖至左栏固定” */
  dragHint?: string;
  /** 拖拽提示详细气泡文案 */
  dragTooltip?: string;
}

export interface XmProHubPageProps {
  /** 主标题，例如“控制中心”、“运营中心” */
  title: string;
  /** 标题旁大写英文胶囊，如“CONTROL HUB” */
  badgeText?: string;
  /** 副标题或业务描述 */
  subtitle?: string;
  /** 头部主图标 */
  icon?: string;
  /** 分类列表 */
  categories: XmHubCategory[];
  /** 卡片项列表 */
  items: XmHubItem[];
  /** 卡片点击事件 */
  onItemClick?: (item: XmHubItem, e: MouseEvent) => void;
  /** 搜索占位提示文案（保留兼容） */
  searchPlaceholder?: string;
  /** 状态文字（保留兼容，UI已根据规范清理移除） */
  statusText?: string;
  /** 头部自定义扩展区域（位于标题和分类 Tab 之间，可放指标看板） */
  headerExtra?: JSX.Element;
  /** 底部自定义扩展区域 */
  footerExtra?: JSX.Element;
  /** 是否展示路径小标签，默认 true */
  showPath?: boolean;
  /** 自定义空状态文案 */
  emptyText?: string;
  /** 附加 class */
  class?: string;
  /** 是否启用卡片拖拽与排序（默认 true） */
  draggable?: boolean;
  /** 卡片排序持久化 storageKey 前缀 */
  storageKeyPrefix?: string;
  /** 是否隐藏右上角直达同类应用下拉，默认 false (即展示) */
  hideDirectApps?: boolean;
  /** 🚀 全生态智能内置回到顶部 (BackTop)，默认 true，支持传 false 关闭或对象定制 */
  backTop?: boolean | XmHubBackTopConfig;
  /** 🎯 智能记忆滚动位置与浏览状态（默认 true，切页返回时无缝还原浏览高度） */
  restoreScroll?: boolean;
  /** 🎛️ 卡片展示视图模式（'card' 标准卡片 | 'compact' 紧凑小卡 | 'list' 精简列表） */
  viewMode?: XmHubViewMode;
  /** 初始默认视图模式，默认 'card'，优先读取用户 localStorage 偏好记忆 */
  defaultViewMode?: XmHubViewMode;
  /** 视图模式变更回调 */
  onViewModeChange?: (mode: XmHubViewMode) => void;
  /** 是否隐藏右上角视图模式切换器，默认 false */
  hideViewSwitcher?: boolean;
}

export interface XmHubBackTopConfig {
  visibilityHeight?: number;
  themeColor?: string;
  enableBurst?: boolean;
  right?: string;
  bottom?: string;
  class?: string;
  style?: JSX.CSSProperties;
}

export interface XmHubDirectDropdownProps {
  /** 应用列表 */
  items: XmHubItem[];
  /** 中心标题或当前模块名称，如“控制中心”、“运营中心”等 */
  hubTitle?: string;
  /** 当前激活的应用 ID（可选，若传入则会展示“当前”高亮及角标） */
  currentAppId?: string;
  /** 点击应用回调 */
  onSelectApp?: (item: XmHubItem) => void;
  /** 触发按钮文案，默认为“直达同类应用” */
  triggerText?: string;
  /** 触发按钮附加样式 class */
  triggerClass?: string;
  /** 下拉弹窗水平对齐方式，默认 'right' */
  align?: 'left' | 'right';
  /** 附加 class */
  class?: string;
}

export interface XmHubViewSwitcherProps {
  /** 当前选中的视图模式 */
  viewMode: XmHubViewMode;
  /** 切换视图模式回调 */
  onChangeViewMode: (mode: XmHubViewMode) => void;
  /** 触发器按钮附加样式 */
  triggerClass?: string;
  /** 容器附加 class */
  class?: string;
  /** 下拉弹窗水平对齐方式，默认 'right' */
  align?: 'left' | 'right';
}
