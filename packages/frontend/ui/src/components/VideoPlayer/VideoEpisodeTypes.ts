/**
 * VideoEpisodeTypes.ts — 全生态视频剧集列表契约（某内部产品 / 边下边播共用）
 */

export interface VideoEpisodeItem {
  /** 展示名（通常不含扩展名） */
  name: string
  /** 选择回调主键：本地路径或可播放 URL */
  path: string
  extension?: string
  sizeDisplay?: string
}

export interface VideoEpisodeListData {
  episodes: VideoEpisodeItem[]
  currentIndex: number
  seriesName?: string
  dirPath?: string
  /** 当前播放路径（优先于 currentIndex，避免路径规范化差异导致高亮错位） */
  currentPath?: string
}
