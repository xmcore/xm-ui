/**
 * MediaRangeCutter — 类型与配置契约
 */
export interface MediaRangeCutterProps {
  /** 媒体总时长 (秒)，默认 60 */
  totalDuration?: number;
  /** 当前切片起始秒数 (秒) */
  start: number;
  /** 当前切片时长 (秒) */
  duration: number;
  /** 当前播放头所在秒数 (秒) */
  currentTime?: number;
  /** 是否正在试听播放 */
  isPlaying?: boolean;
  /** 最小切片时长 (秒)，默认 3 */
  minDuration?: number;
  /** 最大切片时长 (秒)，默认 60 */
  maxDuration?: number;
  /** 主题色，默认 var(--brand, #e11d48) */
  themeColor?: string;
  /** 选中的铃声格式：'m4r' | 'mp3' */
  format?: 'm4r' | 'mp3';
  /** 格式变更回调 */
  onFormatChange?: (format: 'm4r' | 'mp3') => void;
  /** 起始时间与时长变化回调 */
  onChange: (range: { start: number; duration: number; end: number }) => void;
  /** 试听播放头拖动跳转回调 */
  onSeek?: (time: number) => void;
  /** 点击试听/暂停回调 */
  onTogglePlay?: () => void;
  /** 额外的容器类名 */
  class?: string;
}

export type DragMode = 'none' | 'start' | 'end' | 'middle' | 'pan';
