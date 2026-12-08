/**
 * Table 列级装配：常见展示列（头像+标题、联系方式、产品徽章）
 */
import type { JSX } from '../utils/solidCompat';
import type { TableColumn } from '../Table';
import type { ProTableFilterField } from '../proTableFilterTypes';
export interface AvatarTitleMetaColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  avatarSrc: (row: T) => string | null | undefined
  avatarName: (row: T) => string
  primary: (row: T) => string
  meta: (row: T) => string
  avatarSize?: number
  /** @default true（管理端头像列建议开启缓存击穿） */
  cacheBust?: boolean
  renderAvatar?: (ctx: {
    row: T
    size: number
    src?: string
    name: string
    online?: boolean
    showStatus?: boolean
  }) => JSX.Element
}

/** 左头像 + 主标题 + 灰色次行（如管理端「用户信息」列） */
export function avatarTitleMetaColumn<T>(cfg: AvatarTitleMetaColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'user',
    title: cfg.title,
    width: cfg.width,
    cellPreset: {
      type: 'avatarStack',
      avatarSrc: cfg.avatarSrc,
      avatarName: cfg.avatarName,
      primary: cfg.primary,
      meta: cfg.meta,
      avatarSize: cfg.avatarSize,
      cacheBust: cfg.cacheBust ?? true,
      renderAvatar: cfg.renderAvatar,
    },
  }
}

export interface ContactIconsColumnConfig<T> {
  key?: string
  title: string
  width?: string | number
  getPhone: (row: T) => string | null | undefined
  getEmail: (row: T) => string | null | undefined
  emptyLabel?: string
}

/** 电话/邮箱图标栈；无联系方式时显示灰色占位 */
export function contactIconsColumn<T>(cfg: ContactIconsColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'contact',
    title: cfg.title,
    width: cfg.width,
    cellPreset: {
      type: 'contactStack',
      getPhone: cfg.getPhone,
      getEmail: cfg.getEmail,
      emptyText: cfg.emptyLabel ?? '-',
    },
  }
}

export interface ProductBadgeTableColumnConfig<T> {
  key?: string
  title?: string
  width?: string | number
  tableFilter?: ProTableFilterField
  getProductKey: (row: T) => string | null | undefined
  outline?: boolean
  showKey?: boolean
  textClass?: string
}

/** 单行 `ProductBadge`（应用徽章列，统一展示官方 Logo + 产品 Key） */
export function productBadgeTableColumn<T>(cfg: ProductBadgeTableColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'product',
    title: cfg.title ?? '应用',
    width: cfg.width,
    ...(cfg.tableFilter ? { tableFilter: cfg.tableFilter } : {}),
    cellPreset: {
      type: 'productBadge',
      productKey: cfg.getProductKey,
      outline: cfg.outline ?? true,
      showKey: cfg.showKey ?? true,
      textClass: cfg.textClass ?? 'text-xs font-mono font-600 text-[var(--text-primary)] leading-tight',
    },
  }
}

export interface MatrixProductBadgeColumnConfig<T> {
  key?: string
  title?: string
  width?: string | number
  ellipsize?: boolean
  showKey?: boolean
  cellTitle: (row: T) => string
  getProductCode: (row: T) => string | null | undefined
  getFallbackLabel: (row: T) => string | null | undefined
}

/**
 * 品牌矩阵徽章列（统一展示官方 Logo + 产品 Key）
 */
export function matrixProductBadgeColumn<T>(cfg: MatrixProductBadgeColumnConfig<T>): TableColumn<T> {
  return {
    key: cfg.key ?? 'product',
    title: cfg.title ?? '应用',
    width: cfg.width,
    ellipsize: cfg.ellipsize ?? true,
    cellTitle: cfg.cellTitle,
    cellPreset: {
      type: 'matrixProductBadge',
      getProductCode: cfg.getProductCode,
      getFallbackLabel: cfg.getFallbackLabel,
      showKey: cfg.showKey ?? true,
    },
  }
}
