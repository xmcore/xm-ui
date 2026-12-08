/**
 * DesktopWrapAroundRibbon — 桌面环绕武装带 3D 穿梭流类型定义
 * 严格遵循 docs/standards/solidjs-2-import-rules.md，单文件 ≤ 300 行
 */

import type { JSX } from '@solidjs/web';
export interface RibbonMediaItem {
  id: string | number
  title: string
  coverUrl: string
  backdropUrl?: string
  subtitle?: string
  rating?: string
  badge?: string
  year?: string
  raw?: any
}

export interface DesktopWrapAroundRibbonProps {
  /** 轮播影视数据 */
  items: RibbonMediaItem[]
  /** 倾斜轨迹角度（度数，默认 45°） */
  angleDeg?: number
  /** 轨道列数（默认 4 列，对应草图多轨武装带） */
  trackCount?: number
  /** 中间凸起最大深度（像素，默认 150） */
  maxZ?: number
  /** 流动速度（像素/秒，默认 48） */
  flowSpeed?: number
  /** 是否处于全屏桌面透明叠加层（默认 true） */
  isOverlay?: boolean
  /** 是否禁用昂贵的 DOM 热区同步（全屏交互模式下开启可消除 72 次 DOM 回流开销） */
  disableHitboxSync?: boolean
  /** 主窗口屏幕几何尺寸（用于精准对齐包裹红框窗口） */
  windowRect?: { x: number; y: number; width: number; height: number }
  /** 自定义卡片渲染器（复用桌面端统一卡片组件） */
  renderCard?: (item: RibbonMediaItem) => JSX.Element
  /** 卡片基准宽度（默认 126px） */
  cardWidth?: number
  /** 卡片基准高度（默认 226px） */
  cardHeight?: number
  /** 触发卡片打开交互的模式：'dblclick' 双击打开（默认，彻底杜绝长按拖动误触），'click' 单击打开，'both' 两者皆可 */
  openTrigger?: 'dblclick' | 'click' | 'both'
  /** 是否展示卡片元数据（标题、评分，默认 true） */
  showMeta?: boolean
  /** 点击卡片回调 */
  onItemClick?: (item: RibbonMediaItem) => void
  /** 双击卡片回调 */
  onItemDblClick?: (item: RibbonMediaItem) => void
  /** 悬停卡片回调 */
  onItemHover?: (item: RibbonMediaItem | null) => void
  /** 嵌入式 HUD 插槽 */
  children?: JSX.Element
  class?: string
  style?: JSX.CSSProperties
  /** 暂停渲染（播放器打开时彻底停帧，把 GPU/CPU 让给视频解码） */
  paused?: boolean
}
