import { VinylController } from '../NowPlaying/VinylController';
import { ProgressBar } from './ProgressBar';
import type { PlayerControlBarProps } from './index';

/**
 * PlayerControlBar 的裸条：只有拱起的进度曲线和上一首 / 唱片 / 下一首，没有底、没有标题和音量。
 * 桌面小视频窗与音乐唱片下方共用这一条。
 */
export function PlayerControlBare(props: { bar: PlayerControlBarProps }) {
  const bar = () => props.bar;
  const tone = () => (bar().theme === 'light' ? 'light' : 'dark');
  return (
    <div class="w-full bg-transparent flex flex-col items-stretch select-none pointer-events-auto">
      <ProgressBar
        currentTime={bar().currentTime}
        duration={bar().duration}
        progress={bar().progress}
        onSeek={(pct) => bar().onSeek?.(pct)}
        theme={tone()}
        surface={bar().surface}
        isStandalone
        showWaveLyric={false}
      />
      <div class="flex items-center justify-center -mt-1">
        <VinylController
          title={bar().title}
          artist={bar().artist}
          coverUrl={bar().coverUrl}
          isPlaying={bar().isPlaying}
          theme={tone()}
          surface={bar().surface}
          size={40}
          gap="10px"
          enableParticles={false}
          hasPrev={Boolean(bar().onPrev)}
          hasNext={Boolean(bar().onNext)}
          onPlayPauseClick={() => bar().onTogglePlay?.()}
          onPrev={() => bar().onPrev?.()}
          onNext={() => bar().onNext?.()}
        />
      </div>
    </div>
  );
}
