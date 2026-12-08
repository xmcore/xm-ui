/**
 * NowPlayingModal.tsx — 全生态统一沉浸式正在播放全屏视听中枢
 * 100% 对齐 某内部产品 沉浸式母带视听规范，服务于 某产品、某内部产品 及全生态音频产品
 * 单文件严格遵守 ≤ 300 行死锁规范
 */
import { xmZVar } from '@xmcore/tokens';
import { onSettled, onCleanup, Show, Portal, type JSX } from '../../utils/solidCompat';
import { NowPlayingView } from './NowPlayingView';
import { PlayerControlBar } from '../PlayerControlBar';

export interface NowPlayingModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  artist?: string;
  album?: string;
  subtitle?: string;
  coverUrl?: string;
  isPlaying: boolean;
  currentTime?: number;
  duration?: number;
  progress?: number;
  volume?: number;
  isMuted?: boolean;
  playMode?: 'sequence' | 'loop' | 'random' | 'single';
  isFavorite?: boolean;
  lyrics?: Array<{ time: number; text: string }>;
  currentLyric?: string;
  onTogglePlay?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onSeek?: (progress: number) => void;
  onVolumeChange?: (vol: number) => void;
  onToggleMute?: () => void;
  onTogglePlayMode?: () => void;
  onToggleFavorite?: () => void;
  extraTools?: JSX.Element;
  /** 自定义中央视听舞台扩展插槽 (若未指定则默认呈现黑胶拟真旋转 + 环形同心光环) */
  centerStageSlot?: JSX.Element;
  children?: JSX.Element;
}

export function NowPlayingModal(props: NowPlayingModalProps) {
  // ESC 快捷键收起大屏播放器
  onSettled(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!props.open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        props.onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const displayTitle = () => props.title || '正在播放';
  const displayArtist = () => props.artist || '独立原声';
  const displayLyric = () => props.currentLyric || props.subtitle || `${displayTitle()} · ${displayArtist()}`;

  return (
    <Show when={props.open}>
      {/* 🛡️ 使用 Portal 挂载到 body 最顶层，彻底遮盖窗口外壳标题栏，达到真正的电影级沉浸全屏 */}
      <Portal>
        <div
          class="fixed inset-0 flex flex-col justify-between overflow-hidden select-none bg-[#0a0a0c] text-white"
          style={{
            'z-index': xmZVar('nowPlayingModal'),
            'backdrop-filter': 'blur(24px)',
            animation: 'nowPlayingFadeIn 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          role="dialog"
          aria-modal="true"
          aria-label="沉浸式正在播放视听空间"
        >
          {/* ═══ 顶层全景弥散氛围高斯模糊背景 ═══ */}
          <div
            class="absolute inset-0 pointer-events-none z-0 overflow-hidden"
            style={{
              'background-image': props.coverUrl ? `url("${props.coverUrl}")` : undefined,
              'background-size': 'cover',
              'background-position': 'center',
              filter: 'blur(88px) brightness(0.32) saturate(1.7)',
              transform: 'scale(1.35)',
            }}
          />
          <div class="absolute inset-0 pointer-events-none z-0 bg-gradient-to-b from-[rgba(0,0,0,0.7)] via-[rgba(0,0,0,0.25)] to-[rgba(0,0,0,0.9)]" />

          {/* ═══ 1. 顶部极简操作与绝对居中标题栏 (去除多余收起与母带标签，对齐中心轴) ═══ */}
          <header class="relative z-20 w-full h-16 shrink-0 flex items-center justify-between px-6 pt-3 select-none">
            {/* 顶栏中央：曲目名称与创作者绝对水平居中，与下方黑胶唱片 100% 在同一条垂直中轴线 */}
            <div class="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center max-w-[65vw] text-center px-4 pointer-events-none">
              <h2 class="text-sm sm:text-base font-bold text-white truncate max-w-full drop-shadow-md">
                {displayTitle()}
              </h2>
              <p class="text-xs text-[rgba(255,255,255,0.7)] truncate max-w-full mt-0.5 font-medium">
                {displayArtist()}
              </p>
            </div>

            {/* 顶栏右上角：优雅半透明极简关闭按钮 */}
            <div class="ml-auto relative z-30">
              <button
                type="button"
                class="w-9 h-9 rounded-full flex items-center justify-center bg-[rgba(255,255,255,0.12)] hover:bg-[rgba(255,255,255,0.25)] active:scale-95 text-white transition-all cursor-pointer border border-[rgba(255,255,255,0.18)] shadow-lg"
                title="关闭 (Esc)"
                onClick={props.onClose}
                aria-label="关闭播放器"
              >
                <i class="i-carbon-close text-xl font-bold" />
              </button>
            </div>
          </header>

          {/* ═══ 2. 核心中轴同心视听舞台 (黑胶拟真旋转 + 频域光环 + 环轨歌词) ═══ */}
          <main class="relative z-10 flex-1 min-h-0 flex items-center justify-center p-2 sm:p-4 overflow-visible">
            <Show when={props.centerStageSlot || props.children} fallback={
              <div class="w-full h-full flex items-center justify-center overflow-visible">
                <NowPlayingView
                  title={displayTitle()}
                  artist={displayArtist()}
                  album={props.album}
                  coverUrl={props.coverUrl}
                  isPlaying={props.isPlaying}
                  currentLyric={displayLyric()}
                  discSize={290}
                  showCoverBackground={false}
                  onTogglePlay={props.onTogglePlay}
                />
              </div>
            }>
              {props.centerStageSlot || props.children}
            </Show>
          </main>

          {/* ═══ 3. 底部通栏全通经典播控栏 (100% 对齐 某内部产品，通栏纯透融入全屏弥散氛围底色) ═══ */}
          <footer class="relative z-20 shrink-0 w-full bg-transparent pt-2 pb-1 sm:pb-2">
            <PlayerControlBar
              theme="transparent"
              isStandalone={false}
              title={displayTitle()}
              artist={displayArtist()}
              subtitle={props.subtitle}
              coverUrl={props.coverUrl}
              isPlaying={props.isPlaying}
              currentTime={props.currentTime}
              duration={props.duration}
              progress={props.progress}
              volume={props.volume}
              isMuted={props.isMuted}
              playMode={props.playMode}
              isFavorite={props.isFavorite}
              onTogglePlay={props.onTogglePlay}
              onPrev={props.onPrev}
              onNext={props.onNext}
              onSeek={props.onSeek}
              onVolumeChange={props.onVolumeChange}
              onToggleMute={props.onToggleMute}
              onTogglePlayMode={props.onTogglePlayMode}
              onToggleFavorite={props.onToggleFavorite}
              extraTools={props.extraTools}
              enableParticles={true}
              enableKeyboardShortcuts={props.open}
            />
          </footer>
        </div>
      </Portal>
    </Show>
  );
}

export default NowPlayingModal;
