import type { JSX } from '../utils/solidCompat';

export interface WechatAccountOption {
  /** 唯一标识，如 wxid 或 id */
  id?: string;
  /** 唯一值，如 wxid 或 id，与 value 匹配 */
  value?: string;
  /** 显示名称/昵称 */
  name?: string;
  /** 别名/备注，兼容通用 label 属性 */
  label?: string;
  /** 头像 URL */
  avatar?: string;
  /** 原始微信号 */
  wxid?: string;
  /** 是否在线 */
  online?: boolean;
  /** 标签/说明文字 */
  tag?: string;
  /** 账号平台：wechat | qq | whatsapp | wecom，用于头像角标 Logo */
  platform?: string;
  /** 自定义图标（如“全部微信”图标） */
  icon?: JSX.Element;
  /** 任意自定义附加数据 */
  raw?: any;
}

export interface WechatAccountDropdownProps {
  /** 当前选中的昵称/名称（数据驱动模式下若未传，则自动从 options[value] 推导） */
  name?: string;
  /** 当前选中的头像 URL（数据驱动模式下若未传，则自动从 options[value] 推导） */
  avatar?: string;
  /** 前缀标签（例如 "当前微信:"，不传则不显示） */
  label?: string;
  /** 是否在线（控制在线微点） */
  online?: boolean;
  /** 是否自适应铺满父容器宽度 (block 模式) */
  block?: boolean;
  /** 触发器额外 class */
  class?: string;
  /** 下拉浮层面板额外 class（默认 w-64） */
  panelClass?: string;
  /** 对齐方式，默认 'right' */
  align?: 'left' | 'right' | 'center';
  /** 互斥组，默认 'global-header-dropdowns' */
  group?: string;
  /** 提示文案 */
  title?: string;
  /** 是否禁用 */
  disabled?: boolean;
  /** 是否展开（受控） */
  open?: boolean;
  /** 默认展开（非受控） */
  defaultOpen?: boolean;
  /** 展开状态变更回调 */
  onOpenChange?: (open: boolean) => void;

  // ════════ 数据驱动模式专属属性 ════════
  /** 当前选中的账号 ID / value（受控） */
  value?: string;
  /** 账号列表选项 */
  options?: WechatAccountOption[];
  /** 切换账号回调 */
  onChange?: (value: string, item: WechatAccountOption) => void;
  /** 浮层顶部标题，默认 '切换微信账号' */
  panelTitle?: string;
  /** 是否显示全部微信选项（适合统计报表等合并大盘场景） */
  allowAll?: boolean;
  /** 全部微信文案，默认 '全部微信 (合并统计)' */
  allLabel?: string;
  /** 全部微信对应的值，默认 'all' */
  allValue?: string;
  /** 全部微信专属图标，默认 i-carbon-user-multiple 图标 */
  allIcon?: JSX.Element;
  /** 是否启用快速搜索过滤 */
  searchable?: boolean;
  /** 搜索占位符 */
  searchPlaceholder?: string;
  /** 列表为空时的提示文案，默认 '暂无已检测的微信实例' */
  emptyText?: string;

  /** 核心业务 Slot 插槽：若传入则使用自定义 Slot，未传入则使用默认数据驱动面板 */
  children?: JSX.Element | ((ctx: { close: () => void }) => JSX.Element);
  /** 账户级头像自定义渲染 */
  renderAccountAvatar?: (ctx: {
    size: number
    name: string
    src?: string | null
    online?: boolean
    showStatus?: boolean
  }) => JSX.Element;
}

export type WechatAccountSelectProps = WechatAccountDropdownProps;
export type PlatformAccountOption = WechatAccountOption;
export type PlatformAccountDropdownProps = WechatAccountDropdownProps;
export type PlatformAccountSelectProps = WechatAccountDropdownProps;
