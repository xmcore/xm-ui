import { JSX } from '../../utils/solidCompat';
export interface IndustryProfile {
  id: string;
  name: string;
  product?: string;
  icon?: string;
}

export interface IndustryPickerProps {
  /** 当前选中的行业名称（单选为字符串，多选为字符串数组） */
  value?: string | string[];
  /** 选中回调，传出行业名称、行业 ID 和完整行业对象 */
  onChange?: (name: string | string[], id?: string | string[], profile?: IndustryProfile | IndustryProfile[]) => void;
  /** 可选：占位符 */
  placeholder?: string;
  /** 渲染模式：'single' 单选 | 'multiple' 多选 */
  mode?: 'single' | 'multiple';
  /** 是否内联渲染（直接平铺，去掉触发按钮） */
  inline?: boolean;
  /** 多选上限 */
  maxSelection?: number;
  /** 自定义项渲染 */
  customRender?: (ind: IndustryProfile, isActive: boolean, onSelect: () => void) => JSX.Element;
  /** 主题：'brand' (绿) | 'amber' (金) */
  theme?: 'brand' | 'amber';
  /** 选项尾部配置按钮点击 */
  onSettingsClick?: (profile: IndustryProfile) => void;
  /** 可选：静态或外部预拉取的行业列表数据源 */
  industries?: IndustryProfile[];
  /** 数据拉取函数 (必须返回 profiles 数组) */
  onFetch?: () => Promise<{ profiles: IndustryProfile[]; active_id?: string }>;
  /** 数据自动拉取（默认 true） */
  autoFetch?: boolean;
  /** 切换行业时是否弹出确认框（默认 false，仅 某内部产品 header 使用） */
  confirmOnSwitch?: boolean;
  /** 按钮尺寸：'sm' | 'md' | 'lg'，默认 'md' (ProTable 风格) */
  size?: 'sm' | 'md' | 'lg';
  /** 订阅配额信息（用于 Feature Gate 展示锁定/解锁） */
  quota?: {
    /** 当前版本最大可用行业数，-1=不限 */
    max: number;
    /** 当前版本名称 */
    planName: string;
    /** 已激活的行业 ID 列表（配额内的） */
    activatedIds: string[];
    /** 自定义行业已使用数量（不含通用行业） */
    usedCount?: number;
    /** 点击锁定项或升级按钮时的回调 */
    onUpgrade?: () => void;
    /** 点击管理已有行业配置时的回调 */
    onManage?: () => void;
  };
  /** 视觉风格：'light' 亮色 | 'dark' 暗色 | 'glass' 玻璃态 (默认根据环境推断) */
  variant?: 'light' | 'dark' | 'glass';
  /** 是否显示清除按钮 */
  clearable?: boolean;
  /** 内置提示标签（如"行业:"），显示在值之前，用于紧凑布局 */
  prompt?: string;
  /** 是否极简紧凑布局（隐藏文本，只留图标与下箭头，适合 Header 对齐） */
  compact?: boolean;
  /** 下拉框展开状态（受控模式可选） */
  open?: boolean;
  /** 下拉框展开状态变更回调 */
  onOpenChange?: (open: boolean) => void;
  /** 下拉面板对齐方向，默认 left（compact 默认 right） */
  align?: 'left' | 'right' | 'center';
  /** 触发按钮悬停提示文字（仅包裹在按钮外层，不影响弹出面板） */
  tooltip?: string | JSX.Element;
  /** 可选回退/默认快捷选项（常用于"跟随系统默认设置"等场景） */
  fallbackOption?: {
    label: string;
    onSelect: () => void;
    isActive?: boolean;
    icon?: string;
  };
}
