/**
 * 地理位置实体数据结构
 */
export interface LocationData {
  /** 格式化综合中文地名（如：中国·广东省·深圳市） */
  location_name?: string
  /** 国家 */
  country?: string
  /** 省份/直辖市 */
  province?: string
  /** 城市 */
  city?: string
  /** 区县 */
  district?: string
  /** 经度 (WGS84) */
  longitude?: number
  /** 纬度 (WGS84) */
  latitude?: number
  /** 来源客户端 IP */
  ip?: string
  /** 标题或业务附加名称 */
  title?: string
}

/**
 * LocationViewerModal 属性
 */
export interface LocationViewerModalProps {
  open: boolean
  onClose: () => void
  location?: LocationData | null
  title?: string
  /** 是否只读（默认 true，若为 false 开启点击地图标点/选点模式） */
  readonly?: boolean
  /** 标点/选点回调 */
  onSelectPoint?: (coord: [number, number], address?: string) => void
}

/**
 * LocationBadge 属性
 */
export interface LocationBadgeProps {
  location?: LocationData | null
  /** 外部直接提供展示文案 */
  text?: string
  /** 点击唤起地图查看 */
  onClickMap?: (loc: LocationData) => void
  /** 自定义样式类 */
  class?: string
}
