import { createMemo, JSX, Show } from '../../utils/solidCompat';
import { VinylDisc } from './VinylDisc';
import { SpectrumVisualizer } from './SpectrumVisualizer';
import { LyricWave } from './LyricWave';
import { resolveCoverUrl, getAestheticFallbackBackground } from './vinylDiscHelpers';
import './vinyl-disc.css';

export interface NowPlayingViewProps {
  id?: string;
  title?: string;
  artist?: string;
  album?: string;
  coverUrl?: string;
  track?: any;
  isPlaying: boolean;
  currentLyric?: string;
  discSize?: number;
  color?: string;
  showNebulaCover?: boolean;
  particleEffect?: string;
  particleColor?: string;
  windSpeed?: number;
  weatherType?: string;
  isLyricVisible?: boolean;
  showCoverBackground?: boolean;
  onTogglePlay?: () => void;
  onDblClick?: (e: MouseEvent) => void;
  onMouseDown?: (e: MouseEvent) => void;
  onTriggerVortex?: () => void;
  customCoverRenderer?: JSX.Element;
  class?: string;
  style?: JSX.CSSProperties;
}

export function NowPlayingView(props: NowPlayingViewProps) {
  const size = () => props.discSize || 260;
  const resolvedCover = createMemo(() => resolveCoverUrl(props.coverUrl));
  const fallbackBg = createMemo(() => getAestheticFallbackBackground(props.title || props.id || 'xm-ui'));
  const showBg = () => props.showCoverBackground !== false;

  return (
    <div
      class={`relative flex flex-col items-center justify-center w-full h-full min-h-[360px] select-none overflow-visible ${props.class || ''}`}
      style={props.style}
    >
      {/* 沉浸式超模糊专辑封面 / 双色 HSL 渐变通透背景 */}
      <Show when={showBg()}>
        <Show
          when={resolvedCover()}
          fallback={
            <div
              class="absolute inset-0 pointer-events-none z-0 overflow-hidden transition-all duration-700"
              style={{
                background: fallbackBg(),
                filter: 'blur(55px) brightness(0.5) saturate(1.4)',
                transform: 'scale(1.3)',
              }}
            />
          }
        >
          <div
            class="absolute inset-0 pointer-events-none z-0 overflow-hidden transition-all duration-700"
            style={{
              'background-image': `url(${resolvedCover()})`,
              'background-size': 'cover',
              'background-position': 'center',
              filter: 'blur(65px) brightness(0.45) saturate(1.5)',
              transform: 'scale(1.3)',
            }}
          />
        </Show>
        <div class="absolute inset-0 pointer-events-none z-0 bg-gradient-to-b from-[rgba(0,0,0,0.3)] via-[rgba(0,0,0,0.1)] to-[rgba(0,0,0,0.65)]" />
      </Show>

      {/* 绝对同心中轴舞台 */}
      <div class="cover-area relative z-10 overflow-visible">
        <div class="disc-container overflow-visible">
          {/* 1. 频域发光 Canvas 霓虹底座 */}
          <SpectrumVisualizer
            isPlaying={props.isPlaying}
            isNebulaMode={props.showNebulaCover}
            color={props.color}
            size={size() + 80}
          />

          {/* 2. 2D/3D 核心黑胶唱片 (集中死锁居中) */}
          <div class="player-vinyl-wrapper overflow-visible">
            <Show
              when={props.customCoverRenderer}
              fallback={
                <VinylDisc
                  id={props.id}
                  title={props.title}
                  artist={props.artist}
                  coverUrl={props.coverUrl}
                  track={props.track}
                  isPlaying={props.isPlaying}
                  variant="large"
                  size={size()}
                  interactive={true}
                  particleEffect={props.particleEffect}
                  particleColor={props.particleColor}
                  windSpeed={props.windSpeed}
                  weatherType={props.weatherType}
                  onClick={() => props.onTogglePlay?.()}
                  onDblClick={(e) => props.onDblClick?.(e)}
                  onMouseDown={(e) => props.onMouseDown?.(e)}
                  onTriggerVortex={() => props.onTriggerVortex?.()}
                />
              }
            >
              {props.customCoverRenderer}
            </Show>
          </div>

          {/* 同心环轨动态歌词（与 3D 唱片中心绑定，始终水平垂直居中） */}
          <Show when={props.isLyricVisible !== false}>
            <LyricWave
              lyric={props.currentLyric || props.title}
              artist={props.artist}
              album={props.album}
              isNebulaMode={props.showNebulaCover}
            />
          </Show>
        </div>
      </div>
    </div>
  );
}

export default NowPlayingView;
