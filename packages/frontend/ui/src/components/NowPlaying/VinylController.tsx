import { createSignal, createMemo, onCleanup, onSettled, JSX } from '../../utils/solidCompat';
import { DesktopInkIcon } from '../fx/RemoteArtifacts/DesktopInkIcon';
import { VinylDisc } from './VinylDisc';
import type { AmbientPalette } from './ambientPalette';
import type { VinylDetachAction } from './vinylDetach';

export interface VinylControllerProps {
  track?: any;
  title?: string;
  artist?: string;
  coverUrl?: string;
  isPlaying: boolean;
  active?: boolean;
  size?: number | 'auto';
  gap?: string;
  btnClass?: string;
  prevIconClass?: string;
  nextIconClass?: string;
  preventMouseDown?: boolean;
  showTooltip?: boolean;
  class?: string;
  style?: JSX.CSSProperties | string;
  btnStyle?: JSX.CSSProperties | string;
  playBtnId?: string;
  playBtnAriaLabel?: string;
  enableParticles?: boolean;
  enableVortexPortal?: boolean;
  theme?: 'light' | 'dark';
  ambientPalette?: AmbientPalette;
  particleColor?: string;
  colors?: string[];
  onTriggerVortex?: () => void;
  onPlay?: (track: any) => void;
  onPrev?: () => void;
  onNext?: () => void;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPlayPauseClick?: (e: MouseEvent) => void;
  /** 桌面透明叠层：上一首 / 下一首用壁纸双墨 */
  surface?: 'desktop';
  /** 拖到桌面后的呈现：默认音频唱片；视频为桌面小窗 */
  mediaMode?: 'audio' | 'video';
  videoPath?: string;
  videoPlayUrl?: string;
  videoVolume?: number;
  videoMuted?: boolean;
  videoPlaybackRate?: number;
  playbackTime?: number;
  playbackDuration?: number;
  detachId?: string;
  onSeek?: (progress: number) => void;
}

export function VinylController(props: VinylControllerProps) {
  const theme = () => props.theme || 'light';
  const [prevActive, setPrevActive] = createSignal(false);
  const [nextActive, setNextActive] = createSignal(false);
  let prevTimer: ReturnType<typeof setTimeout> | null = null;
  let nextTimer: ReturnType<typeof setTimeout> | null = null;

  onCleanup(() => {
    if (prevTimer) clearTimeout(prevTimer);
    if (nextTimer) clearTimeout(nextTimer);
  });

  // 监听全生态播放器键盘切歌热键 (ArrowLeft/ArrowRight)，激活上一首/下一首按钮的拟态 Hover/Active 视觉高亮
  onSettled(() => {
    if (typeof window === 'undefined') return;
    const handlePlayerHotkey = (e: Event) => {
      const customEvent = e as CustomEvent<{ action: string }>;
      const action = customEvent.detail?.action;
      if (action === 'prev') {
        setPrevActive(true);
        if (prevTimer) clearTimeout(prevTimer);
        prevTimer = setTimeout(() => setPrevActive(false), 300);
      } else if (action === 'next') {
        setNextActive(true);
        if (nextTimer) clearTimeout(nextTimer);
        nextTimer = setTimeout(() => setNextActive(false), 300);
      }
    };

    window.addEventListener('xm-player-hotkey', handlePlayerHotkey);
    return () => {
      window.removeEventListener('xm-player-hotkey', handlePlayerHotkey);
    };
  });

  const handlePrev = (e: MouseEvent) => {
    e.stopPropagation();
    if (props.hasPrev !== false) {
      props.onPrev?.();
    }
  };

  const handleNext = (e: MouseEvent) => {
    e.stopPropagation();
    if (props.hasNext !== false) {
      props.onNext?.();
    }
  };

  const handlePlayPause = (e: MouseEvent) => {
    e.stopPropagation();
    if (props.onPlayPauseClick) {
      props.onPlayPauseClick(e);
    } else if (props.onPlay && props.track) {
      props.onPlay(props.track);
    }
  };

  // 拖到桌面后操作条仅保留切歌；播放/暂停与窗口内一致，单击唱片本体即可
  const detachActions = createMemo((): VinylDetachAction[] => [
    ...(props.onPrev && props.hasPrev !== false
      ? [{ key: 'prev', icon: 'i-carbon-skip-back-filled', label: '上一首', onAction: () => props.onPrev?.() }]
      : []),
    ...(props.onNext && props.hasNext !== false
      ? [{ key: 'next', icon: 'i-carbon-skip-forward-filled', label: '下一首', onAction: () => props.onNext?.() }]
      : []),
  ]);

  const handleMouseDown = (e: MouseEvent) => {
    if (props.preventMouseDown) {
      e.preventDefault();
    }
  };

  const containerStyle = createMemo(() => {
    const customStyle = typeof props.style === 'object' ? props.style : {};
    const isAuto = !props.size || props.size === 'auto';
    const layoutStyle = !isAuto
      ? {
          display: 'inline-flex',
          'align-items': 'center',
          'justify-content': 'center',
          gap: props.gap || '14px',
        }
      : {
          display: 'flex',
          'align-items': 'center',
          'justify-content': 'center',
          gap: props.gap || '14px',
          height: '100%',
        };
    return { ...layoutStyle, ...customStyle };
  });

  const discSize = () => {
    if (props.size === 'auto' || !props.size) return 44;
    return typeof props.size === 'number' ? props.size : 44;
  };

  const defaultBtnClass = () => {
    if (props.btnClass) return props.btnClass;
    if (theme() === 'dark') {
      return 'w-8 h-8 rounded-full flex items-center justify-center text-[rgba(255,255,255,0.8)] hover:text-white hover:bg-[rgba(255,255,255,0.1)] transition-all duration-200 cursor-pointer border-0 bg-transparent';
    }
    return 'w-8 h-8 rounded-full flex items-center justify-center text-gray-600 hover:text-[var(--brand,#e11d48)] hover:bg-[rgba(0,0,0,0.05)] transition-all duration-200 cursor-pointer border-0 bg-transparent';
  };

  const prevBtnClass = createMemo(() => {
    const base = defaultBtnClass();
    if (!prevActive()) return base;
    return theme() === 'dark'
      ? `${base} !text-white !bg-[rgba(255,255,255,0.18)] scale-110 shadow-sm`
      : `${base} !text-[var(--brand,#e11d48)] !bg-[rgba(0,0,0,0.08)] scale-110 shadow-sm`;
  });

  const nextBtnClass = createMemo(() => {
    const base = defaultBtnClass();
    if (!nextActive()) return base;
    return theme() === 'dark'
      ? `${base} !text-white !bg-[rgba(255,255,255,0.18)] scale-110 shadow-sm`
      : `${base} !text-[var(--brand,#e11d48)] !bg-[rgba(0,0,0,0.08)] scale-110 shadow-sm`;
  });

  return (
    <div
      class={`vinyl-controller select-none ${props.class || ''}`}
      style={containerStyle()}
    >
      {/* 1. 上一首按钮 */}
      <button
        type="button"
        aria-disabled={props.hasPrev === false}
        class={[
          prevBtnClass(),
          props.hasPrev === false ? 'opacity-45 cursor-not-allowed' : '',
        ].filter(Boolean).join(' ')}
        onClick={handlePrev}
        onMouseDown={handleMouseDown}
        style={props.btnStyle}
        title={props.hasPrev === false ? '无上一项' : '上一首'}
        aria-label="上一首"
      >
        {props.surface === 'desktop' ? (
          <DesktopInkIcon iconClass={props.prevIconClass || 'i-carbon-skip-back text-base'} />
        ) : (
          <span class={props.prevIconClass || 'i-carbon-skip-back text-base'} />
        )}
      </button>

      {/* 2. 中心 3D 旋转黑胶唱片（含星轨粒子与封面旋转） */}
      <div
        id={props.playBtnId || 'player-play-pause-btn'}
        data-player-disc-anchor=""
        class="relative inline-flex items-center justify-center cursor-pointer transition-transform hover:scale-105 active:scale-95 my-0.5"
        onClick={handlePlayPause}
        title={props.isPlaying ? '暂停' : '播放'}
        aria-label={props.playBtnAriaLabel || (props.isPlaying ? '暂停' : '播放')}
      >
        <VinylDisc
          id={props.detachId}
          track={props.track}
          title={props.title || props.track?.title}
          artist={props.artist || props.track?.artist || props.track?.authorName}
          coverUrl={props.coverUrl || props.track?.coverUrl}
          isPlaying={props.isPlaying}
          size={discSize()}
          variant="mini"
          interactive={true}
          active={props.active ?? true}
          enableParticles={props.enableParticles ?? true}
          enableVortexPortal={props.enableVortexPortal}
          onTriggerVortex={props.onTriggerVortex}
          ambientPalette={props.ambientPalette}
          particleColor={props.particleColor}
          colors={props.colors}
          mediaMode={props.mediaMode}
          videoPath={props.videoPath}
          videoPlayUrl={props.videoPlayUrl}
          videoVolume={props.videoVolume}
          videoMuted={props.videoMuted}
          videoPlaybackRate={props.videoPlaybackRate}
          playbackTime={props.playbackTime}
          playbackDuration={props.playbackDuration}
          onSeek={props.onSeek}
          onClick={handlePlayPause}
          detachActions={detachActions}
        />
      </div>

      {/* 3. 下一首按钮 */}
      <button
        type="button"
        aria-disabled={props.hasNext === false}
        class={[
          nextBtnClass(),
          props.hasNext === false ? 'opacity-45 cursor-not-allowed' : '',
        ].filter(Boolean).join(' ')}
        onClick={handleNext}
        onMouseDown={handleMouseDown}
        style={props.btnStyle}
        title={props.hasNext === false ? '无下一项' : '下一首'}
        aria-label="下一首"
      >
        {props.surface === 'desktop' ? (
          <DesktopInkIcon iconClass={props.nextIconClass || 'i-carbon-skip-forward text-base'} />
        ) : (
          <span class={props.nextIconClass || 'i-carbon-skip-forward text-base'} />
        )}
      </button>
    </div>
  );
}

export default VinylController;
