import { VinylController } from '../NowPlaying/VinylController';
import type { PlayerControlBarProps } from './index';

/** 母带条中心唱片。进度从播放条读，拖到桌面后控制条拖动的是同一条音轨。 */
export function PlayerBarVinyl(props: { bar: PlayerControlBarProps; theme: 'light' | 'transparent' | 'dark' }) {
  const bar = () => props.bar;
  return (
    <VinylController
      title={bar().title}
      artist={bar().artist}
      coverUrl={bar().coverUrl}
      isPlaying={bar().isPlaying}
      theme={props.theme === 'dark' || props.theme === 'transparent' ? 'dark' : 'light'}
      surface={bar().surface}
      size={44}
      gap="12px"
      enableParticles={bar().enableParticles ?? true}
      mediaMode="audio"
      detachId={bar().detachId}
      playbackTime={bar().currentTime}
      playbackDuration={bar().duration}
      onPlayPauseClick={() => bar().onTogglePlay?.()}
      onPrev={() => bar().onPrev?.()}
      onNext={() => bar().onNext?.()}
      onSeek={(progress) => bar().onSeek?.(progress)}
    />
  );
}
