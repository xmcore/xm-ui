import type { JSX } from '../../utils/solidCompat';
import type { ProTableFilterField } from '../components/proTableFilterTypes';

/** 四向安全区像素值 */
export interface SafeAreaInsets {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

/** 头部背景穿透与渐隐模式 */
export type HeaderBackdropMode = 'none' | 'brand-fade' | 'bleed-fade';

/** 头部背景亮度主题（自动采样或手动指定） */
export type HeaderBackdropTheme = 'light' | 'dark';

/** 头部背景配置 */
export interface HeaderBackdropConfig {
  /** 模式：none 无背景；brand-fade 品牌微渐变；bleed-fade 刘海穿透渐隐（支持自定义图片） */
  mode?: HeaderBackdropMode;
  /** 自定义背景图片 URL / DataURL */
  imageUrl?: string | null;
  /** 是否允许用户点击设置/上传自定义背景图片 */
  allowCustomUpload?: boolean;
  /** 本地持久化存储 key（开启 allowCustomUpload 时自动读写） */
  storageKey?: string;
  /** 渐隐覆盖高度（不含刘海安全区，默认 180px） */
  fadeHeight?: number;
  /** 自定义背景变更回调 */
  onImageChange?: (url: string | null) => void;
  /** 顶部亮度采样完成或主题变化回调（可用于联动 @xm/shell 状态栏明暗） */
  onThemeDetected?: (theme: HeaderBackdropTheme) => void;
}

/** 头部数据驱动筛选配置 */
export interface HeaderFilterConfig {
  /** 是否开启头部筛选 */
  enabled?: boolean;
  /** 触发方式：auto（桌面 hover+click，移动 click）| hover | click */
  trigger?: 'auto' | 'hover' | 'click';
  /** 数据驱动筛选字段（复用 ProTableFilterField） */
  fields: ProTableFilterField[];
  /** 当前筛选值 */
  values: Record<string, string | undefined>;
  /** 筛选值变更回调 */
  onChange: (next: Record<string, string | undefined>) => void;
  /** 缺省值（不计入激活数量） */
  defaultValues?: Record<string, string | undefined>;
  /** 重置回调 */
  onReset?: () => void;
  /** 图标类名（默认 i-carbon-filter） */
  icon?: string;
  /** 悬浮窗标题 */
  title?: string;
  /** 触发器提示 */
  tooltip?: string;
  /** 尺寸 */
  size?: 'sm' | 'md';
}

/** 头部配置对象（数据驱动用法） */
export interface PageScaffoldHeaderConfig {
  /** 页面标题 */
  title?: JSX.Element;
  /** 副标题/描述 */
  subtitle?: JSX.Element;
  /** 是否显示返回按钮 */
  showBack?: boolean;
  /** 返回按钮回调 */
  onBack?: () => void;
  /** 左侧自定义插槽（替代默认返回按钮） */
  leftSlot?: JSX.Element;
  /** 中间自定义插槽（替代默认标题） */
  centerSlot?: JSX.Element;
  /** 右侧操作区插槽（排在筛选图标旁） */
  rightSlot?: JSX.Element;
  /** 头部下方渐隐背景覆盖区插槽（例如个人中心头像与用户信息区） */
  heroSlot?: JSX.Element;
  /** 穿透与渐隐背景配置 */
  backdrop?: HeaderBackdropConfig;
  /** 头部筛选配置 */
  filter?: HeaderFilterConfig;
  /** 是否隐藏头部 */
  hidden?: boolean;
  /** 额外类名 */
  class?: string;
}

/** PageScaffold 主容器属性 */
export interface PageScaffoldProps {
  /** 数据驱动头部配置，也可直接在 children 中使用 <PageScaffold.Header> */
  header?: PageScaffoldHeaderConfig;
  /** 底部固定栏内容（如 <MobileTabBar /> 或操作条），Body 会自动测量其高度并避让 */
  footer?: JSX.Element;
  /** 是否自动在软键盘弹出时隐藏底部栏（默认 true） */
  hideFooterOnKeyboard?: boolean;
  /** 是否接管滚动（默认 true，中间 Body 独立滚动；false 时由外部控制） */
  scrollable?: boolean;
  /** Body 额外内边距类名（默认无，业务按需传） */
  bodyClass?: string;
  /** Body 滚动回调 */
  onBodyScroll?: (scrollTop: number, el: HTMLElement) => void;
  /** 获取 Body 滚动容器引用（可传给 BackTop） */
  bodyRef?: (el: HTMLElement) => void;
  /** 可选自定义头部渲染器（供 StandardPage 注入 StandardHeader 复用背景穿透与滚动状态） */
  renderHeader?: (ctx: {
    insets: SafeAreaInsets;
    isLandscape: boolean;
    scrollTop: number;
    isDarkTheme: boolean;
    resolvedBackdropImage: string | null;
    onBackdropImageChange: (url: string | null) => void;
  }) => JSX.Element;
  /** 根容器额外类名 */
  class?: string;
  /** 子内容 */
  children?: JSX.Element;
}

/** Scaffold 上下文状态 */
export interface ScaffoldContextValue {
  insets: () => SafeAreaInsets;
  bottomBarHeight: () => number;
  keyboardOpen: () => boolean;
  isLandscape: () => boolean;
  scrollTop: () => number;
  backdropTheme: () => HeaderBackdropTheme;
  setBackdropTheme: (theme: HeaderBackdropTheme) => void;
}
