export type AudioPlayMode = 'single' | 'loop' | 'random' | 'sequence';

export interface UseAudioPlayerOptions {
  /** 初始或动态音频资源 URL */
  src?: () => string | undefined;
  /** 默认播放模式，缺省为 'single' */
  defaultPlayMode?: AudioPlayMode;
  /** 音量持久化 Storage Key */
  storageKey?: string;
  /** 是否在切歌或设置新源后自动起播 */
  autoPlay?: boolean;
  /** 播放结束（且非单曲循环）时的下一首切歌回调 */
  onNext?: () => void;
  /** 上一首切歌回调 */
  onPrev?: () => void;
  /** 播放错误回调 */
  onError?: (err: any) => void;
  /** 播放状态变更回调 */
  onPlayStateChange?: (isPlaying: boolean) => void;
}

export interface AudioPlayerController {
  isPlaying: () => boolean;
  isBuffering: () => boolean;
  currentTime: () => number;
  duration: () => number;
  progress: () => number;
  playMode: () => AudioPlayMode;
  volume: () => number;
  isMuted: () => boolean;
  effectiveVolume: () => number;
  setPlayMode: (mode: AudioPlayMode) => void;
  togglePlayMode: () => AudioPlayMode;
  play: () => Promise<void>;
  pause: () => void;
  togglePlay: () => void;
  seekTo: (pct: number) => void;
  seekToSec: (sec: number) => void;
  setVolume: (vol: number) => void;
  toggleMute: () => void;
  getAudioElement: () => HTMLAudioElement | null;
  controlBarProps: () => {
    isPlaying: boolean;
    currentTime: number;
    duration: number;
    progress: number;
    volume: number;
    isMuted: boolean;
    playMode: AudioPlayMode;
    onTogglePlay: () => void;
    onSeek: (pct: number) => void;
    onVolumeChange: (vol: number) => void;
    onToggleMute: () => void;
    onTogglePlayMode: () => void;
    onPrev?: () => void;
    onNext?: () => void;
  };
}
