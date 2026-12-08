import { VinylController } from '../NowPlaying/VinylController';
import type { VideoControlsProps } from './types';

/** 播放条上的唱片：带上与主窗同一路画面，拖到桌面后才是小视频窗而不是一张碟。 */
export function VideoBarVinyl(props: {
  controls: VideoControlsProps;
  size: number;
  gap: string;
}) {
  const src = () => (props.controls.detachSrc || '').trim();
  const remote = () => /^(https?:|blob:|data:)/i.test(src());
  return (
    <VinylController
      coverUrl={props.controls.poster}
      title={props.controls.title}
      isPlaying={props.controls.playing}
      size={props.size}
      gap={props.gap}
      enableParticles={true}
      theme="dark"
      hasPrev={props.controls.hasPrev}
      hasNext={props.controls.hasNext}
      onPlayPauseClick={props.controls.onTogglePlay}
      onPrev={() => props.controls.onPrevEpisode?.()}
      onNext={() => props.controls.onNextEpisode?.()}
      mediaMode={src() ? 'video' : undefined}
      videoPlayUrl={src() || undefined}
      videoPath={src() && !remote() ? src() : undefined}
      videoMuted={true}
      videoVolume={props.controls.muted ? 0 : props.controls.volume}
      videoPlaybackRate={props.controls.speed}
      playbackTime={props.controls.currentTime}
      playbackDuration={props.controls.duration}
      detachId={props.controls.detachId || src() || undefined}
      onSeek={props.controls.onSeek}
    />
  );
}
