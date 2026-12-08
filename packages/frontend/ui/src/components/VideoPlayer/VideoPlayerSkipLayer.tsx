/**
 * VideoPlayerSkipLayer.tsx — 片头片尾跳过执行层
 *
 * 从 VideoPlayer 拆出（守住单文件 300 行铁律），只负责把 skipPoints 契约
 * 接到播放状态上，并渲染可撤销提示。
 */

import { createCreditsSkipPlayback } from './useCreditsSkipPlayback';
import { VideoSkipNotice } from './VideoSkipNotice';
import type { VideoSkipPoints } from './types';

export interface VideoPlayerSkipLayerProps {
  skipPoints: () => VideoSkipPoints | undefined;
  currentTime: () => number;
  duration: () => number;
  playing: () => boolean;
  getVideo: () => HTMLVideoElement | undefined;
  /** 宿主统一的 seek 通道（兼容流式 seek 偏移与缓冲区冻结） */
  seekTo: (seconds: number) => void;
}

export function VideoPlayerSkipLayer(props: VideoPlayerSkipLayerProps) {
  const skip = createCreditsSkipPlayback({
    skipPoints: props.skipPoints,
    currentTime: props.currentTime,
    duration: props.duration,
    isPlaying: props.playing,
    getVideo: props.getVideo,
    seekTo: props.seekTo,
  });

  return (
    <VideoSkipNotice
      notice={skip.notice()}
      onUndo={skip.undo}
      onDismiss={skip.dismiss}
    />
  );
}
