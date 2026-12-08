import type { VideoControlsProps, VideoPlayerProps } from './types';

/** 从 VideoPlayer 拆出底栏 controls 对象，守住单文件 300 行。 */
export function buildVideoPlayerDockControls(input: {
  props: VideoPlayerProps;
  playing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  speed: number;
  progress: number;
  controlsVisible: boolean;
  poster?: string;
  playMode: VideoControlsProps['playMode'];
  onTogglePlayMode: () => void;
  isFullscreen: boolean;
  managedSrc: string;
  onTogglePlay: () => void;
  onSeek: (pct: number) => void;
  onSeekRelative: (sec: number) => void;
  onVolumeChange: (v: number) => void;
  onToggleMute: () => void;
  onSpeedChange: (s: number) => void;
  onToggleFullscreen: () => void;
}): VideoControlsProps {
  const p = input.props;
  return {
    playing: input.playing,
    currentTime: input.currentTime,
    duration: input.duration,
    volume: input.volume,
    muted: input.muted,
    speed: input.speed,
    progress: input.progress,
    visible: input.controlsVisible,
    poster: input.poster,
    title: p.title,
    isFavorite: p.isFavorite,
    onToggleFavorite: p.onToggleFavorite,
    playMode: input.playMode,
    onTogglePlayMode: input.onTogglePlayMode,
    hasPrev: p.hasPrev,
    hasNext: p.hasNext,
    onPrevEpisode: p.onPrevEpisode,
    onNextEpisode: p.onNextEpisode,
    customActionsSlot: p.customActionsSlot,
    customLeftSlot: p.customLeftSlot,
    leftOverflowActions: p.leftOverflowActions,
    rightOverflowActions: p.rightOverflowActions,
    sideToolItems: p.sideToolItems,
    metaSlot: p.metaSlot,
    isFullscreen: input.isFullscreen,
    detachSrc: input.managedSrc || p.src,
    detachId: p.playbackKey || p.src,
    onTogglePlay: input.onTogglePlay,
    onSeek: input.onSeek,
    onSeekRelative: input.onSeekRelative,
    onVolumeChange: input.onVolumeChange,
    onToggleMute: input.onToggleMute,
    onSpeedChange: input.onSpeedChange,
    onToggleFullscreen: input.onToggleFullscreen,
  };
}