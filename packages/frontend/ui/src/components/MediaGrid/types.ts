import type { JSX } from '@solidjs/web';

import type { MediaCardData } from '../MediaCard/types'

export interface MediaGridProps {
  items: MediaCardData[]
  loading?: boolean
  skeletonCount?: number
  gap?: number | string
  columns?: number
  minItemWidth?: number
  class?: string
  style?: JSX.CSSProperties
  renderItem?: (item: MediaCardData, index: number) => JSX.Element
  onItemClick?: (item: MediaCardData) => void
  onItemHover?: (item: MediaCardData | null) => void
}
