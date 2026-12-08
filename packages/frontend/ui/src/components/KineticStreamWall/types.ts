import type { JSX } from '../../utils/solidCompat'

/**
 * 动力学流动卡片数据模型
 */
export interface ImageCacheEntry {
  img: HTMLImageElement
  loaded: boolean
  error: boolean
}

export interface KineticStreamItem {
  /** 唯一标识 */
  id: string | number
  /** 影视/内容标题 */
  title: string
  /** 封面海报图 URL */
  coverUrl: string
  /** 横版剧照 URL（沉浸背景优选，无则回退 coverUrl） */
  backdropUrl?: string
  /** 副标题/年份/分类描述（可选） */
  subtitle?: string
  /** 徽标标签（如 '独家', 'TOP 10', '新剧' 等） */
  badge?: string
  /** 评分（如 '9.2', 8.8） */
  rating?: string | number
  /** 标签组 */
  tags?: string[]
  /** 原始业务透传对象 */
  raw?: any
}

/**
 * KineticStreamWall 动力学倾斜画廊属性定义
 */
export interface KineticStreamWallProps {
  /** 数据项源 */
  items: KineticStreamItem[]
  /** 倾斜角度（度数，默认 45°，推荐 35° ~ 45°） */
  angleDeg?: number
  /** 卡片基础宽度 (px)，默认 165 */
  cardWidth?: number
  /** 卡片基础高度 (px)，默认 245 (约 2:3 黄金海报比例) */
  cardHeight?: number
  /** 卡片圆角 (px)，默认 12 */
  cardRadius?: number
  /** 水平列间距 (px)，默认 28 */
  gapX?: number
  /** 垂直项间距 (px)，默认 24 */
  gapY?: number
  /** 基础巡航流动速度 (px/frame)，默认 0.65 */
  speed?: number
  /** 是否开启奇偶列对冲反向流动，默认 true */
  alternateDirection?: boolean
  /** 点击卡片回调 */
  onItemClick?: (item: KineticStreamItem) => void
  /** 鼠标悬停/离开卡片回调（可用于联动全景动态毛玻璃剧照背景） */
  onItemHover?: (item: KineticStreamItem | null) => void
  /** 自定义最外层 class */
  class?: string
  /** 自定义外层样式 */
  style?: JSX.CSSProperties
  /** 悬浮 HUD 容器插槽（可在倾斜流之上嵌入搜索条、分类标签组等） */
  children?: JSX.Element
  /** 背景微光网格与暗角遮罩，默认 true */
  ambientBackdrop?: boolean
  /** 用户滚动/拖动浏览达到阈值时加载更多数据的回调 */
  onLoadMore?: () => void
  /** 是否允许鼠标拖拽/滑动手势拨动列，默认 true */
  draggable?: boolean
  /** 是否允许鼠标滚轮滚动列，默认 true */
  wheelScrollable?: boolean
  /** 是否开启 360° 交互式角度控制罗盘（长按/右键呼出空间罗盘，鼠标滑动指针可旋转排版角度），默认 true */
  interactiveAngle?: boolean
  /** 角度变化回调 (度数 0 ~ 360) */
  onAngleChange?: (angleDeg: number) => void
  /** 暂停渲染（如全屏播放器打开时）：彻底停掉 60fps Canvas 绘制，把 GPU 让给视频解码 */
  paused?: boolean
}
