export type MediaFillKind = 'video' | 'image' | 'file'

export interface MediaFillItem {
  id: string
  kind: MediaFillKind
  name?: string
  /** 图片地址，或视频可播放地址 */
  src?: string
  /** 视频本地路径，交给 VideoCard 抽首帧 */
  filePath?: string
}

export interface MediaFillBoardProps {
  items?: MediaFillItem[]
  /** 未传 maxItems 时默认不限数量 */
  maxItems?: number
  /** 显式 false 时不显示待上传格 */
  canAdd?: boolean
  addLabel?: string
  addIcon?: string
  disabled?: boolean
  loading?: boolean
  loadingText?: string
  tipText?: string
  class?: string
  confirmTitle?: string
  onAdd?: () => void
  onRemove?: (item: MediaFillItem) => void
  onPreview?: (item: MediaFillItem, index: number) => void
  onDropFiles?: (files: File[]) => void
  onDropPaths?: (paths: string[]) => void
}
