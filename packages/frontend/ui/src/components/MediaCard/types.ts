/**
 * MediaCard 零件类型定义 — 全局公共影视海报卡片
 * 纯数据驱动，支持传入通用字段或任意原始媒体对象
 */

import type { JSX } from '@solidjs/web';
export interface MediaCardData {
  id: string | number
  title?: string
  name?: string
  poster_path?: string | null
  coverUrl?: string | null
  vote_average?: number | null
  rating?: string | number | null
  release_date?: string | null
  first_air_date?: string | null
  year?: string | number | null
  media_type?: string | 'movie' | 'tv' | null
  badge?: string | null
  channel?: string | null
  overview?: string | null
  raw?: any
}

export interface MediaCardProps {
  movie?: MediaCardData
  item?: MediaCardData
  width?: number | string
  height?: number | string
  showRating?: boolean
  showBadge?: boolean
  showMeta?: boolean
  class?: string
  style?: JSX.CSSProperties
  onClick?: (data: MediaCardData) => void
  onDblClick?: (data: MediaCardData) => void
  onHover?: (data: MediaCardData | null) => void
}
