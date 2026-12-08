/// VideoCard 通用类型定义

import type { JSX } from '@solidjs/web';
export interface VideoCardItem {
  name?: string;
  title?: string;
  path?: string;
  filePath?: string;
  url?: string;
  size?: number;
  size_bytes?: number;
  size_display?: string;
  extension?: string;
  modified?: number;
  is_audio?: boolean;
  coverUrl?: string | null;
}

export interface VideoCardProps {
  /** 兼容传入完整的条目对象 (例如 FileEntry) */
  entry?: any;
  /** 单独传入文件路径 */
  filePath?: string;
  /** 单独传入可直接播放/预览的 HTTP 或 Blob URL */
  previewUrl?: string;
  /** 单独传入文件名或标题 */
  fileName?: string;
  title?: string;
  /** 单独传入文件大小（字节数或显示字符串） */
  fileSize?: number;
  sizeDisplay?: string;
  /** 自定义封面或海报 URL */
  coverUrl?: string | null;
  /** 正在播放状态指示 */
  isPlaying?: boolean;
  /** 激活选中指示 */
  isActive?: boolean;
  /** 紧凑模式：适用于小弹窗、并排同行布局 (如营销素材中的随发短视频) */
  compact?: boolean;
  /** 自定义高度类名，如 'h-[160px]' */
  heightClass?: string;
  /** 隐藏下半部详情文案（仅保留纯画面+悬浮播放） */
  hideDetails?: boolean;
  /** 是否展示右上角格式徽章（默认 true） */
  showBadge?: boolean;
  /** 扩展操作插槽 (如更换、删除操作组) */
  actions?: JSX.Element;
  /** 点击卡片整体 */
  onClick?: (path: string) => void;
  /** 单击选中回调 */
  onSelect?: (path: string) => void;
  /** 触发播放回调（若未传则默认调用全局 filePreview.open 全屏弹窗播放） */
  onVideoPlay?: (path: string) => void;
  /** 双击直接播放回调 */
  onDblClick?: (path: string) => void;
  /** 右键菜单回调 */
  onContextMenu?: (e: MouseEvent, path: string) => void;
  /** 多选模式 */
  selectable?: boolean;
  isSelected?: boolean;
  onToggleSelect?: (path: string) => void;
  /** 移除操作回调 */
  onRemove?: () => void;
  /** 自定义容器样式类名 */
  class?: string;
  /** 长按拖到桌面（需产品 `installVinylDesktopDetach`），默认 true */
  detachable?: boolean;
  /** 列表/卡片底部观看进度（0–100） */
  playbackPercent?: number;
  /** 已观看秒数，拖到桌面时与主窗口同一续播点 */
  playbackTime?: number;
  /** 总时长秒数 */
  playbackDuration?: number;
  /** 已观看时长文案，如 12:34 */
  playbackPositionLabel?: string;
  /** 总时长文案，如 45:34 */
  playbackDurationLabel?: string;
  /** 源文件已失效（如已被删除或移动） */
  invalid?: boolean;
  /** 失效角标文案，默认「已失效」 */
  invalidLabel?: string;
  /** 点击已失效卡片时的回调（未传则不触发无效播放） */
  onInvalidClick?: (path: string) => void;
}
