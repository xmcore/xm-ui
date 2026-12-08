import type { JSX } from '../utils/solidCompat'

export interface SidebarProps extends JSX.HTMLAttributes<HTMLElement> {
  /** 占满父级宽度（忽略 w-[220px] 等配置） */
  fitContainer?: boolean
  /** 折叠状态 (PC模式下有效) */
  collapsed?: boolean
  /** 折叠状态改变回调 */
  onCollapseChange?: (collapsed: boolean) => void
  /** 移动端下是否展开抽屉 */
  open?: boolean
  /** 移动端下关闭抽屉的回调 */
  onClose?: () => void
  /** 移动端检测断点，默认 768px */
  mobileBreakpoint?: number
  /** 自定义展开时的宽度，默认为 200px */
  width?: string
  /** 自定义折叠时的宽度，默认为 52px */
  collapsedWidth?: string
  /** 菜单垂直对齐方式，默认 'center' */
  valign?: 'top' | 'center'
  /** 是否禁用桌面端自动顶部避让 */
  disableTopPadding?: boolean
  /** 是否启用全景沉浸质感 */
  glass?: boolean | 'transparent' | 'frosted'
  /** 是否显示右侧分割线 */
  border?: boolean
}
