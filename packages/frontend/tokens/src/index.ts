/**
 * @xmcore/tokens — XM设计令牌
 *
 * CSS 变量 + TypeScript 常量
 */

export {
  XM_Z_INDEX,
  XM_Z_DIALOG_LAYER_KEYS,
  XM_Z_DRAWER_CONTAINER_KEYS,
  xmZIndexCssVarName,
  xmZVar,
  ensureXmZIndexCssVariables,
  type XmZIndexKey,
  type XmZDialogLayerKey,
  type XmZDrawerContainerKey,
} from './z-index'

// 品牌色（默认经典商业钴蓝，产品根据 theme config 动态注入）
export const BRAND_PRIMARY = '#2563EB'
export const BRAND_PRIMARY_LIGHT = '#60A5FA'
export const BRAND_PRIMARY_DEEP = '#1D4ED8'

// 文字色
export const TEXT_PRIMARY = '#1A1A2E'
export const TEXT_SECONDARY = '#4A4A6A'
export const TEXT_MUTED = '#8E8EA0'

// 背景色（全生态统一定义为纯净浅色）
export const BG_PRIMARY = '#FFFFFF'
export const BG_SECONDARY = '#F8F9FA'
export const BG_DARK = '#F8F9FA' // 兼容性导出，统一映射到浅色次级背景

// 间距
export const SPACE = {
  xs: '4px',
  sm: '8px',
  md: '16px',
  lg: '24px',
  xl: '32px',
  xxl: '48px',
} as const

// 圆角
export const RADIUS = {
  sm: '6px',
  md: '10px',
  lg: '16px',
  full: '9999px',
} as const

// 字体
export const FONT_FAMILY = "'Inter', 'Noto Sans SC', system-ui, -apple-system, sans-serif"
