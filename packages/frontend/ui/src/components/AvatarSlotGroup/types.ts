import type { JSX } from '../../utils/solidCompat';

export interface AvatarSlotGroupItem {
  id?: string | number;
  src?: string;
  name?: string;
  wxid?: string;
  tooltip?: JSX.Element | string;
}

export interface AvatarSlotGroupProps {
  /** 结构化数据源 */
  items?: AvatarSlotGroupItem[];
  /** 快捷 wxid / 标识符列表（支持逗号分隔字符串或数组） */
  wxids?: string | string[];
  /** 快捷名称列表（支持逗号分隔字符串或数组） */
  names?: string | string[];
  /** 自定义头像解析函数 */
  resolveAvatar?: (key: string, item?: AvatarSlotGroupItem) => string;
  /** 空态主提示文案，默认“选择好友绑定 (可多选)” */
  emptyText?: string;
  /** 空态图标，默认 "i-carbon-user-follow" */
  emptyIcon?: string;
  /** 点击头像胶囊或空态按钮时触发（打开选择弹窗） */
  onClick?: () => void;
  /** 兼容别名回调（打开选择弹窗） */
  onEdit?: () => void;
  /** 尺寸阶梯：'2xs'(20px) | 'xs'(24px) | 'sm'(32px, 标配) | 'md'(40px) | 'lg'(48px) | number(自定义像素)，默认 'sm' */
  size?: '2xs' | 'xs' | 'sm' | 'md' | 'lg' | number;
  /** 显式外层卡槽高度（如 32, '32px', 'h-8'），内部头像与间距自动自适应垂直对齐 */
  height?: number | string;
  /** 最大展示头像数，超出显示 +N，默认 4 */
  max?: number;
  /** 是否只读或禁用交互 */
  readOnly?: boolean;
  disabled?: boolean;
  /** 容器额外样式类名 */
  class?: string;
  /** 悬浮提示文案（空态作为备用提示，选中态默认悬浮各成员头像独立显示名称） */
  tooltip?: string;
  /** 空态悬浮提示文案，默认优先使用 tooltip 或 emptyText 或“点击去配置成员” */
  emptyTooltip?: string;
  /** 是否强制在空态时展示文字按钮（默认 false：极简纯图标头像占位胶囊） */
  showEmptyText?: boolean;
  /** 无底衬模式：透明背景、无边框，叠在彩色舱位上时使用 */
  bare?: boolean;
}
