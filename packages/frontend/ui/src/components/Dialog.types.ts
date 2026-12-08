import { JSX } from '../utils/solidCompat';
import { type XmZDialogLayerKey } from '@xmcore/tokens';
export interface DialogFooterAction {
  /** 唯一 key，用于 Solid For 循环 */
  key: string
  /** 按钮文字 */
  text: string
  /** 按钮样式变体，默认 'ghost' */
  variant?: 'primary' | 'brand' | 'danger' | 'ghost' | 'secondary'
  /** 点击回调 */
  onClick: () => void | Promise<void>
  /** 是否处于 loading 状态 */
  loading?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 按钮的特殊 CSS 类名 */
  class?: string
}

export interface DialogHeaderAction {
  /** 唯一 key */
  key: string
  /** 图标 class（如 i-carbon-renew） */
  icon: string
  /** 悬停提示文案 */
  title?: string
  /** 别名提示文案 */
  tooltip?: string
  /** 点击回调 */
  onClick: () => void | Promise<void>
  /** 是否处于加载态（显示转圈动画） */
  loading?: boolean
  /** 是否禁用 */
  disabled?: boolean
  /** 自定义 class */
  class?: string
}

export const DIALOG_SIZE_WIDTHS: Record<string, string> = {
  xs: '24rem', sm: '28rem', md: '34rem', lg: '48rem', xl: '56rem', '2xl': '64rem'
}

export interface DialogProps {
  open?: boolean
  /** 兼容别名属性：亦可使用 isOpen */
  isOpen?: boolean
  onClose: () => void
  /** 与 Footer「取消」同义；未传时回落为 `onClose` */
  onCancel?: () => void
  onOpenChange?: (open: boolean) => void
  onBack?: () => void
  /** 是否显示右上角关闭按钮。默认在 PC 端显示，在移动端默认隐藏 (移动端支持下滑手势与点击遮罩关闭) */
  closable?: boolean
  title?: JSX.Element
  description?: JSX.Element
  children: JSX.Element
  /** 自定义底部内容。若指定则 `cancelText` 与 `okText` 将失效。 */
  footer?: JSX.Element
  /** 规范化底部操作按钮组 (自动统一渲染，防各产品样式失序) */
  footerActions?: DialogFooterAction[]
  /** 快捷属性：显示标准取消按钮及其文案（点击触发 onClose） */
  cancelText?: string
  /** 快捷属性：显示标准确定按钮及其文案 */
  okText?: string
  /** 别名兼容：确定按钮文案 */
  confirmText?: string
  /** 确定按钮回调（支持异步 loading） */
  onOk?: () => void | Promise<void>
  /** 别名兼容：确定按钮回调 */
  onConfirm?: () => void | Promise<void>
  okLoading?: boolean
  confirmLoading?: boolean
  okVariant?: 'primary' | 'brand' | 'danger' | 'ghost' | 'secondary'
  confirmVariant?: 'primary' | 'brand' | 'danger' | 'ghost' | 'secondary'
  /** 底部布局对齐方式 @default 'right' */
  footerAlign?: 'left' | 'center' | 'right'
  maskClosable?: boolean
  /** 弹窗标准尺寸档位: xs(384px) | sm(448px) | md(544px) | lg(768px) | xl(896px) | 2xl(1024px) */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  width?: string | number | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  height?: string | number
  minHeight?: string | number
  maxHeight?: string | number
  class?: string
  style?: JSX.CSSProperties | string
  hideHeader?: boolean
  /** 是否关闭移动端底部安全区自动避让（默认 false，自动避开系统手势条与安全区） */
  ignoreSafeArea?: boolean
  contentClass?: string
  headerExtra?: JSX.Element
  /** 头部中间插槽（用于在三段式弹窗头部居中嵌入 Tabs 切换、筛选条等，极大节省纵向内容空间） */
  headerCenter?: JSX.Element
  /** 头部中间插槽别名（slot 语义兼容） */
  centerSlot?: JSX.Element
  /** 规范化头部右侧操作动作组 (自动统一圆形图标按钮风格，防各产品样式失序) */
  headerActions?: DialogHeaderAction[]
  fullScreen?: boolean
  headerProps?: any
  /**
   * 手动档位（极少用）。
   *
   * ✅ 正常情况下无需传此属性：全局 Dialog 栈管理器会自动按打开顺序分配 z-index，
   *    第1个打开 = modal(1000)，第2个 = 1001，第3个 = 1002，任意顺序关闭均不错位。
   *
   * ⚠️ 仅在需要「绕过自动叠加、强制固定在特定档位」时才传此属性，例如
   *    某些特殊的系统级弹窗需要永远在某个固定层级。
   */
  zIndexKey?: XmZDialogLayerKey
  /**
   * 逃逸用裸 `z-index`（极少用）。与 `zIndexKey` 同时存在时以此为准。
   * 禁止 `XM_Z_INDEX.xxx + N`；需要新档请在 `XM_Z_INDEX` 增键并在此组件扩展 `zIndexKey`。
   */
  zIndex?: number
  /** 是否禁用弹窗标题栏的原生窗口拖拽功能 */
  disableDrag?: boolean
  /** 是否启用全局高阶通透毛玻璃视觉样式（包含 PC 桌面端与 H5 端），默认为 true */
  glass?: boolean
  /** 传入动态识别的主主题色 (如 '#e91e63' 或 'var(--brand)')，供高阶毛玻璃渐变、高光与彩霓弧光深度同调 */
  themeColor?: string
  /** 是否禁用背景遮罩的毛玻璃模糊效果 */
  noMaskBlur?: boolean
  /** 是否启用背景遮罩的毛玻璃模糊效果，默认为 false */
  maskBlur?: boolean
  /** 是否对全屏/移动端弹窗使用完全不透明的实色背景，不采用任何透明/毛玻璃效果 */
  solidBg?: boolean
  /** 遮罩类型：'dark'(半透明黑，默认) | 'light'(半透明白) | 'transparent'(完全透明/无遮罩) */
  maskVariant?: 'dark' | 'light' | 'transparent'
  /**
   * 弹层锚点（默认 auto，**不改变现有生态行为**）：
   * - `auto`：移动端底部抽屉 / PC 居中（现行逻辑）
   * - `center`：强制屏幕居中（含移动端；对齐竞品 van-dialog 提示框）
   * - `bottom`：强制底部抽屉（含 PC）
   */
  placement?: 'auto' | 'center' | 'bottom'
  /**
   * 是否显示移动端顶部拖拽小横杠。
   * 默认：仅底部抽屉模式显示；传 `false` 可强制隐藏（居中提示框务必关掉）。
   */
  showHandleBar?: boolean
  /** 标题额外 class（字号/颜色/对齐由调用方控制） */
  titleClass?: string
  /** 标题行内 style */
  titleStyle?: JSX.CSSProperties | string
  /** 描述额外 class */
  descriptionClass?: string
  /** 底部栏额外 class */
  footerClass?: string
  /** 隐藏底栏顶部分割线（默认 false，保留 border-t） */
  hideFooterBorder?: boolean
  /** 确定按钮额外 class（可覆盖品牌实心，做成竞品红字文本钮） */
  okClass?: string
  /** 取消按钮额外 class */
  cancelClass?: string
}
