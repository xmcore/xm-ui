/**
 * SpatialCineSphere — 3D 桌面全息空间球体影视轮播零件类型定义
 * 严格遵循 docs/standards/solidjs-2-import-rules.md，单文件 ≤ 300 行
 */

import type { JSX } from '@solidjs/web';
export interface CineSphereItem {
  id: string | number
  title: string
  coverUrl: string
  backdropUrl?: string
  subtitle?: string
  rating?: string
  badge?: string
  year?: string
  tags?: string[]
  raw?: any
}

export interface SpatialHitBoxPayload {
  type: 'circle' | 'rect' | 'rotatedRect' | 'polygon'
  id?: string
  x?: number
  y?: number
  radius?: number
  width?: number
  height?: number
  cx?: number
  cy?: number
  angleDeg?: number
  points?: [number, number][]
}

export interface SpatialCineSphereProps {
  /** 电影/剧集数据列表 */
  items: CineSphereItem[]
  /** 虚拟球体半径（像素，默认 850） */
  radius?: number
  /** 是否启用自动巡航缓慢自转（默认 true） */
  autoRotate?: boolean
  /** 巡航自转角速度（度/秒，默认 4.5） */
  autoRotateSpeed?: number
  /** 是否处于桌面透明叠加层全屏模式（默认 true） */
  desktopOverlayMode?: boolean
  /** 点击卡片回调 */
  onItemClick?: (item: CineSphereItem) => void
  /** 悬停卡片回调 */
  onItemHover?: (item: CineSphereItem | null) => void
  /** 角度变化回调 */
  onAngleChange?: (yawDeg: number, pitchDeg: number) => void
  /** 是否开启全息弧面播放态 */
  activePlayingItem?: CineSphereItem | null
  /** 关闭播放态回调 */
  onClosePlaying?: () => void
  /** 嵌入式 HUD 浮层插槽 */
  children?: JSX.Element
  class?: string
  style?: JSX.CSSProperties
}
