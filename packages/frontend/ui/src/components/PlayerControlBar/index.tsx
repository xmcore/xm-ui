import { createSignal, createMemo, JSX, Show } from '../../utils/solidCompat';
import { IconButton } from '../IconButton';
import { PlayerBarVinyl } from './PlayerBarVinyl';
import { PlayerControlBare } from './PlayerControlBare';
import { VolumeWidget } from '../VolumeWidget';
import { ProgressBar } from './ProgressBar';
import { CoverBackdrop } from './CoverBackdrop';
import { usePlayerKeyboardShortcuts } from './usePlayerKeyboardShortcuts';
import { usePlayerBarWidth, usePlayerBarCenter } from './usePlayerBarWidth';
import { DESKTOP_INK_CORE } from '../fx/RemoteArtifacts/desktopSurfaceInk';

export interface PlayerControlBarProps {
  title?: string;
  artist?: string;
  album?: string;
  coverUrl?: string;
  subtitle?: string;
  isPlaying: boolean;
  isFavorite?: boolean;
  currentTime?: number;
  duration?: number;
  progress?: number;
  volume?: number;
  isMuted?: boolean;
  playMode?: 'sequence' | 'loop' | 'random' | 'single';
  theme?: 'light' | 'transparent' | 'dark';
  enableParticles?: boolean;
  enableKeyboardShortcuts?: boolean;
  showWaveLyric?: boolean;
  currentWaveText?: string;
  lyrics?: Array<{ time: number; text: string }>;
  onTogglePlay?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek?: (progress: number) => void;
  onVolumeChange?: (vol: number) => void;
  onToggleMute?: () => void;
  onTogglePlayMode?: () => void;
  onToggleFavorite?: () => void;
  /** 桌面会话 id，预览里用素材 id，避免同一条音轨再拖出一份 */
  detachId?: string;
  onToggleLyric?: () => void;
  onOpenFullscreen?: () => void;
  onOpenSettings?: () => void;
  showCoverBg?: boolean;
  coverBgUrl?: string;
  /** 裸条：无背景，只留拱起的进度曲线和上一首 / 唱片 / 下一首 */
  bare?: boolean;
  /** 桌面透明叠层：进度与切歌键按壁纸双墨上色 */
  surface?: 'desktop';
  isStandalone?: boolean;
  hideVolume?: boolean;
  storageKey?: string;
  centerControls?: JSX.Element;
  leftSection?: JSX.Element;
  collapsed?: boolean;
  userWidget?: JSX.Element;
  extraTools?: JSX.Element;
  targetCenterX?: number;
  barLeft?: number;
  onNavigateToPlayer?: () => void;
  class?: string;
  style?: JSX.CSSProperties;
}

export function PlayerControlBar(props: PlayerControlBarProps) {
  let barRef: HTMLDivElement | undefined;
  const barWidth = usePlayerBarWidth(() => barRef);
  const theme = () => props.theme || 'light';

  usePlayerKeyboardShortcuts(props);

  const { effectiveLocalCx, backdropClipPath, handleHostDiscCenterChange } = usePlayerBarCenter({
    barWidth,
    bare: () => props.bare,
    isStandalone: () => props.isStandalone,
    targetCenterX: () => props.targetCenterX,
    barLeft: () => props.barLeft,
    hasUserWidget: () => Boolean(props.userWidget),
    collapsed: () => props.collapsed,
  });

  const [internalPlayMode, setInternalPlayMode] = createSignal<'sequence' | 'loop' | 'random' | 'single'>('single');
  const currentMode = () => props.playMode || internalPlayMode();
  const handleToggleMode = () => {
    if (props.onTogglePlayMode) {
      props.onTogglePlayMode();
    } else {
      const modes: ('single' | 'loop' | 'random' | 'sequence')[] = ['single', 'loop', 'random', 'sequence'];
      setInternalPlayMode(modes[(modes.indexOf(currentMode()) + 1) % modes.length]);
    }
  };
  const modeIcon = () => {
    const glyph = { loop: 'i-carbon-repeat', random: 'i-carbon-shuffle', single: 'i-carbon-repeat-one', sequence: 'i-carbon-playlist' }[currentMode()] || 'i-carbon-playlist';
    return onDesktop() || currentMode() !== 'single' ? `${glyph} text-base` : `${glyph} text-base text-[var(--brand,#e11d48)]`;
  };
  const modeTitle = () => ({ loop: '列表循环 (点击切换)', random: '随机播放 (点击切换)', single: '单曲循环 (点击切换)', sequence: '顺序播放 (点击切换)' }[currentMode()] || '顺序播放 (点击切换)');

  const containerBgClass = () => (theme() === 'transparent' ? 'bg-transparent border-t-0' : theme() === 'dark' ? 'bg-[rgba(15,23,42,0.65)] border-t-0 backdrop-blur-xl' : 'bg-white border-t-0 shadow-[0_-3px_12px_rgba(0,0,0,0.04)]');
  const textPrimaryClass = () => (theme() === 'transparent' || theme() === 'dark' ? 'text-white' : 'text-gray-800');
  const textSecondaryClass = () => (theme() === 'transparent' || theme() === 'dark' ? 'text-[rgba(255,255,255,0.7)]' : 'text-gray-500');

  const onDesktop = () => props.surface === 'desktop';
  const iconBtnClass = () =>
    onDesktop()
      ? '!w-8 !h-8 hover:bg-[rgba(15,23,42,0.08)]'
      : theme() === 'transparent' || theme() === 'dark'
        ? '!w-8 !h-8 text-[rgba(255,255,255,0.8)] hover:text-white hover:bg-[rgba(255,255,255,0.1)]'
        : '!w-8 !h-8 text-gray-600 hover:text-[var(--brand,#e11d48)] hover:bg-[rgba(0,0,0,0.05)]';
  const iconColor = () => (onDesktop() ? DESKTOP_INK_CORE : undefined);

  const waveText = () => props.currentWaveText || (props.title ? (props.artist ? `${props.title} · ${props.artist}` : props.title) : '');
  const containerHeightClass = () => (theme() === 'transparent' ? 'h-full min-h-[64px]' : 'min-h-[72px] h-auto pb-[max(env(safe-area-inset-bottom,0px),var(--xm-safe-bottom-fallback,0px))]');

  if (props.bare) return <PlayerControlBare bar={props} />;

  return (
    <div
      ref={barRef}
      class={`w-full ${containerHeightClass()} flex flex-col justify-between relative select-none z-40 transition-colors ${props.isStandalone ? 'bg-transparent border-t-0' : containerBgClass()} ${props.class || ''}`}
      style={props.style}
      onClick={() => props.onNavigateToPlayer?.()}
      onDblClick={(e) => {
        if (props.isStandalone) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {/* 动态封面高斯模糊背景层 (对齐全景流光视觉) */}
      <CoverBackdrop show={props.showCoverBg} coverUrl={props.coverBgUrl || props.coverUrl} />

      {/* 动态 3D 拱凸一体化背板层 */}
      <div
        class={`absolute inset-0 pointer-events-none -z-10 ${
          props.isStandalone || theme() === 'transparent'
            ? 'bg-transparent'
            : theme() === 'dark'
              ? 'bg-[rgba(15,23,42,0.65)] backdrop-blur-xl'
              : 'bg-white'
        }`}
        style={{
          'clip-path': backdropClipPath(),
          '-webkit-clip-path': backdropClipPath(),
        }}
      />

      {/* ── 1. 顶层全宽 3D 拱轨 SVG 进度条轨道 ── */}
      <ProgressBar
        currentTime={props.currentTime}
        duration={props.duration}
        progress={props.progress}
        onSeek={props.onSeek}
        controlsCenterX={effectiveLocalCx()}
        onHostDiscCenterChange={handleHostDiscCenterChange}
        theme={theme()}
        surface={props.surface}
        showWaveLyric={props.showWaveLyric}
        currentText={waveText()}
        lyrics={props.lyrics}
        isStandalone={props.isStandalone}
      />

      {/* ── 2. 下层控制区 (三段式排版，中间唱片物理绝对死锁中心) ── */}
      <div class={`flex items-center justify-between w-full min-h-[56px] flex-1 ${(props.userWidget || props.leftSection) ? '!pl-0 pr-4 sm:pr-5' : 'px-4 sm:px-5'} pt-2 pb-1 relative`}>
        {/* 左侧 - 用户挂件与曲目元数据 (与侧边栏严格对齐宽度与右边框分割) */}
        <div class="flex items-center shrink-0 text-left min-w-0 overflow-hidden" style={{ 'max-width': `calc(${effectiveLocalCx()}px - 130px)` }}>
          <Show when={props.userWidget && !props.leftSection}>
            <div
              class={`shrink-0 flex items-center justify-center border-r my-auto ${
                theme() === 'dark' || theme() === 'transparent'
                  ? 'border-[rgba(255,255,255,0.1)]'
                  : 'border-gray-200'
              }`}
              style={{
                width: props.collapsed ? '52px' : '200px',
                'min-width': props.collapsed ? '52px' : '200px',
                'max-width': props.collapsed ? '52px' : '200px',
                transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1), min-width 0.3s cubic-bezier(0.4, 0, 0.2, 1), max-width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                'box-sizing': 'border-box',
                padding: props.collapsed ? '0' : '0 10px',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {props.userWidget}
            </div>
          </Show>

          <Show
            when={props.leftSection}
            fallback={
              <Show
                when={props.title}
                fallback={<div class={`text-xs text-gray-400 ${props.userWidget ? 'pl-4' : ''}`}>未在播放</div>}
              >
                <div
                  class={`min-w-0 w-[240px] max-w-[240px] shrink-0 cursor-pointer hover:opacity-85 transition-opacity ${props.userWidget ? 'pl-4' : ''}`}
                  title="展开沉浸式正在播放界面"
                  onClick={() => props.onNavigateToPlayer ? props.onNavigateToPlayer() : props.onOpenFullscreen?.()}
                >
                  <div class={`text-sm font-semibold truncate leading-tight ${textPrimaryClass()}`}>
                    {props.title}
                  </div>
                  <div class={`text-xs truncate leading-tight mt-0.5 ${textSecondaryClass()}`}>
                    {props.subtitle || (props.artist ? `@${props.artist}` : '原声音频')}
                  </div>
                </div>
              </Show>
            }
          >
            {props.leftSection}
          </Show>
        </div>

        {/* 中间 - 黑胶唱片控制器组：物理绝对死锁几何中心 (支持 centerControls 业务插槽定制) */}
        <div
          data-player-center-anchor=""
          class="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center gap-2 shrink-0 z-20 pointer-events-auto"
          style={{ left: `${effectiveLocalCx()}px` }}
        >
          <Show
            when={props.centerControls}
            fallback={
              <>
                <Show when={props.onTogglePlayMode || props.playMode !== undefined}>
                  <IconButton
                    icon={modeIcon()}
                    onClick={() => handleToggleMode()}
                    title={modeTitle()}
                    class={iconBtnClass()}
                    style={{ color: iconColor() }}
                  />
                </Show>

                <PlayerBarVinyl bar={props} theme={theme()} />

                <Show when={props.onToggleFavorite}>
                  <IconButton
                    icon={props.isFavorite ? 'i-carbon-favorite-filled !text-rose-500 scale-110 transition-transform' : 'i-carbon-favorite'}
                    onClick={(e) => { e.stopPropagation(); props.onToggleFavorite?.(); }}
                    title={props.isFavorite ? '已心动收藏，点击取消' : '心动收藏'}
                    style={{ color: props.isFavorite ? undefined : iconColor() }}
                    class={props.isFavorite ? (theme() === 'transparent' || theme() === 'dark' ? '!w-8 !h-8 !text-rose-500 hover:!bg-[rgba(244,63,94,0.18)]' : '!w-8 !h-8 !text-rose-500 hover:!bg-rose-50') : iconBtnClass()}
                  />
                </Show>
              </>
            }
          >
            {props.centerControls}
          </Show>
        </div>

        {/* 右侧 - 扩展工具组与规范琴键音量调节控件 */}
        <div
          class="flex items-center justify-end gap-2 shrink-0 pr-1 ml-auto"
          style={{ 'max-width': `calc(100% - ${effectiveLocalCx()}px - 130px)` }}
        >
          <Show when={props.extraTools}>{props.extraTools}</Show>

          <Show when={props.onToggleLyric}>
            <IconButton
              icon="i-carbon-text-align-center text-base"
              onClick={() => props.onToggleLyric?.()}
              title="歌词"
              class={iconBtnClass()}
              style={{ color: iconColor() }}
            />
          </Show>

          {/* 规范通用音量控制零件：平时纯净喇叭图标，Hover 浮出垂直琴键滑块浮层，支持滚轮调音与一键静音 */}
          <Show when={!props.hideVolume}>
            <VolumeWidget
              volume={props.volume}
              isMuted={props.isMuted}
              storageKey={props.storageKey}
              onVolumeChange={(vol) => props.onVolumeChange?.(vol)}
              onToggleMute={() => props.onToggleMute?.()}
              orientation="vertical"
              popupVariant={theme() === 'light' ? 'light' : 'glass'}
              class={`rounded-full ${iconBtnClass()}`}
              iconColor={iconColor()}
            />
          </Show>
        </div>
      </div>
    </div>
  );
}

export default PlayerControlBar;
