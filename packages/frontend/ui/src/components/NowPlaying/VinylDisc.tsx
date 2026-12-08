import { createEffect, createMemo, createSignal, Show, JSX } from '../../utils/solidCompat';
import { MusicParticles } from '../MusicParticles';
import {
  resolveCoverUrl,
  resolveDiscCoverUrl,
  getAestheticFallbackBackground,
  resolveAmbientPaletteFromCover,
  brandFallbackPalette,
  preloadCoverImage,
  type AmbientPalette,
} from './vinylDiscHelpers';
import { FirepowerCompanion } from './FirepowerCompanion';
import { isGlobalFirepower } from './firepowerGlobal';
import { useVinylDiscWidth } from './useVinylDiscWidth';
import { useVinylDetach } from './useVinylDetach';
import { VinylDetachGhost } from './VinylDetachGhost';
import { VinylCenterCover } from './VinylCenterCover';
import type { VinylDetachAction } from './vinylDetach';
import './vinyl-disc.css';
import './vinyl-detach.css';
import type { ParticleEffectType } from '../MusicParticles/types';

/** 未显式指定时：智能随机轮播 2D 粒子（引擎内 Fisher-Yates 卡池，约 8s 切一种） */
export const DEFAULT_VINYL_PARTICLE_EFFECT: ParticleEffectType = 'random';

export interface VinylDiscProps {
  id?: string;
  title?: string;
  artist?: string;
  coverUrl?: string;
  /** 本地内置精选兜底封面（0ms 永远即时可见，杜绝加载空白与闪烁） */
  fallbackCoverUrl?: string;
  track?: any;
  isPlaying: boolean;
  variant?: 'large' | 'medium' | 'small' | 'mini';
  size?: number | string;
  sizeOffset?: number;
  class?: string;
  style?: JSX.CSSProperties;
  interactive?: boolean;
  active?: boolean;
  enableVortexPortal?: boolean;
  enableParticles?: boolean;
  enableFirepower?: boolean;
  particleEffect?: string;
  particleColor?: string;
  colors?: string[];
  /** 外部注入氛围盘（如视频按帧采样）；传入时封面取色让位 */
  ambientPalette?: AmbientPalette;
  currentLyricText?: string;
  onActiveParticleChange?: (activeType: string) => void;
  windSpeed?: number;
  weatherType?: string;
  onTriggerVortex?: () => void;
  /** 长按拖到桌面（需产品安装 `@xm/pet-drag/ui` 的 installVinylDesktopDetach）。缺省：带粒子能力且 >32px 的唱片自动开启 */
  detachable?: boolean;
  mediaMode?: 'audio' | 'video';
  videoPath?: string;
  videoPlayUrl?: string;
  videoVolume?: number;
  videoMuted?: boolean;
  videoPlaybackRate?: number;
  playbackTime?: number;
  playbackDuration?: number;
  /** 拖到桌面后悬浮件上追加的操作按钮；可传数组或 createMemo 访问器 */
  detachActions?: VinylDetachAction[] | (() => VinylDetachAction[]);
  onSeek?: (progress: number) => void;
  onClick?: (e: MouseEvent) => void;
  onDblClick?: (e: MouseEvent) => void;
  onMouseDown?: (e: MouseEvent) => void;
  onContextMenu?: (e: MouseEvent) => void;
}

export function VinylDisc(props: VinylDiscProps) {
  const isFirepowerEnabled = () => (props.enableFirepower !== undefined ? props.enableFirepower : isGlobalFirepower());

  const getNumericSize = createMemo(() => {
    if (typeof props.size === 'number') return props.size;
    if (typeof props.size === 'string' && !props.size.includes('%')) {
      const parsed = parseFloat(props.size);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    if (props.variant === 'large') return 260;
    if (props.variant === 'medium') return 120;
    if (props.variant === 'small') return 50;
    if (props.variant === 'mini') return 32;
    return undefined;
  });

  const currentSize = () => getNumericSize() || (typeof props.size === 'number' ? props.size : 50);

  const effectiveCoverUrl = createMemo(() => resolveDiscCoverUrl(props.coverUrl, props.track));

  const [coverPalette, setCoverPalette] = createSignal<AmbientPalette>(brandFallbackPalette());
  let wrapperRef: HTMLDivElement | undefined;
  let containerRef: HTMLDivElement | undefined;
  const discWidth = useVinylDiscWidth(() => containerRef, getNumericSize, () => props.enableParticles !== false);

  const isPlaying = createMemo(() => Boolean(props.isPlaying));

  createEffect(
    () => [effectiveCoverUrl(), props.ambientPalette, props.particleColor] as const,
    ([directUrl, externalPalette, customColor]) => {
      let active = true;
      if (customColor || externalPalette) return () => { active = false; };
      if (!directUrl) {
        setCoverPalette(brandFallbackPalette());
        return () => { active = false; };
      }
      resolveAmbientPaletteFromCover(directUrl).then((palette) => {
        if (!active || !palette) return;
        queueMicrotask(() => {
          if (active) setCoverPalette(palette);
        });
      }).catch(() => {});
      return () => { active = false; };
    },
  );

  const activePalette = createMemo((): AmbientPalette => {
    if (props.ambientPalette) return props.ambientPalette;
    return coverPalette();
  });

  const resolvedParticleColor = () => props.particleColor || activePalette().primary;
  const resolvedParticleColors = () => props.colors || activePalette().colors;
  const resolvedParticleEffect = createMemo((): ParticleEffectType => {
    const eff = props.particleEffect;
    if (eff === 'none') return 'none';
    if (eff && eff.trim() !== '') return eff as ParticleEffectType;
    return DEFAULT_VINYL_PARTICLE_EFFECT;
  });
  const particleMountKey = createMemo(() => {
    const cover = effectiveCoverUrl() || props.coverUrl || '';
    const id = props.id || props.track?.id || props.title || 'disc';
    return `${cover}::${id}::${resolvedParticleEffect()}`;
  });
  const getIconSize = () => Math.max(14, Math.round((getNumericSize() || discWidth() || 120) * 0.22));
  const isLargeDisc = () => props.variant === 'large' || props.variant === 'medium' || currentSize() >= 120;

  const detach = useVinylDetach({
    enabled: () => props.detachable ?? (props.enableParticles !== false && resolvedParticleEffect() !== 'none' && currentSize() > 32),
    getElement: () => wrapperRef ?? containerRef,
    actions: () => {
      const raw = props.detachActions;
      if (!raw) return undefined;
      return typeof raw === 'function' ? raw() : raw;
    },
    onClick: () => props.onClick?.(new MouseEvent('click')),
    onDblClick: () => props.onDblClick?.(new MouseEvent('dblclick')),
    onSeek: (progress) => props.onSeek?.(progress),
    getAppearance: () => ({
      id: props.id || props.track?.id, title: props.title, artist: props.artist,
      coverUrl: effectiveCoverUrl(), fallbackCoverUrl: props.fallbackCoverUrl,
      isPlaying: isPlaying(), variant: props.variant, interactive: props.interactive,
      enableParticles: props.enableParticles, enableFirepower: isFirepowerEnabled(),
      particleEffect: props.particleEffect, particleColor: resolvedParticleColor(), colors: resolvedParticleColors(),
      currentLyricText: props.currentLyricText,
      mediaMode: props.mediaMode,
      videoPath: props.videoPath,
      videoPlayUrl: props.videoPlayUrl,
      videoVolume: props.videoVolume,
      videoMuted: props.videoMuted,
      videoPlaybackRate: props.videoPlaybackRate,
      playbackTime: props.playbackTime,
      playbackDuration: props.playbackDuration,
    }),
  });
  const cssSize = () => (typeof props.size === 'number' ? `${props.size}px` : props.size ? props.size : getNumericSize() ? `${getNumericSize()}px` : undefined);

  // 💥 播放即绽放：无论尺寸大小，播放且未显式关闭时粒子绽放（仅 ≤32px 微型图标默认防御静默）
  const shouldRenderMainParticles = createMemo(() => {
    if (props.enableParticles === false || resolvedParticleEffect() === 'none' || detach.showPlaceholder()) return false;
    if (props.enableParticles === true) return isPlaying() || isFirepowerEnabled();
    if (currentSize() <= 32) return false;
    if (isPlaying()) {
      return true;
    }
    return isFirepowerEnabled();
  });

  // 火力全开伴生流光：仅在开启火力全开、未渲染主粒子且未显式关闭时激活
  const shouldRenderFirepowerCompanion = createMemo(() => {
    if (!isFirepowerEnabled() || props.enableParticles === false || currentSize() <= 32 || detach.showPlaceholder()) return false;
    return !shouldRenderMainParticles();
  });

  // 封面双层无感预加载状态
  const [activeNetworkCover, setActiveNetworkCover] = createSignal<string | null>(null);

  createEffect(
    () => [effectiveCoverUrl(), currentSize()] as const,
    ([url, size]) => {
      if (!url || url.trim() === '') {
        setActiveNetworkCover(null);
        return;
      }
      // 🛡️ 微缩尺寸（≤50px）跳过双层异步预加载，直接使用 URL，减少 new Image() 并发
      if (size <= 50) {
        setActiveNetworkCover(url);
        return;
      }
      return preloadCoverImage(url, (readyUrl) => {
        setActiveNetworkCover(readyUrl);
      });
    }
  );

  const fallbackBgStyle = () => {
    const fb = props.fallbackCoverUrl;
    if (fb && typeof fb === 'string' && fb.trim() !== '') {
      return `url("${resolveCoverUrl(fb)}")`;
    }
    if (props.ambientPalette) return props.ambientPalette.surface;
    const palette = activePalette();
    return palette.surface || getAestheticFallbackBackground(props.title || props.id || 'music');
  };

  return (
    <div
      ref={wrapperRef}
      onMouseDown={(e) => props.onMouseDown?.(e)}
      onPointerDown={detach.onPointerDown}
      onContextMenu={(e) => props.onContextMenu?.(e)}
      class={`vinyl-disc-wrapper relative select-none ${props.class || ''} ${detach.enabled() ? 'no-drag' : ''} ${detach.state() === 'armed' || detach.state() === 'pending' ? 'is-detach-armed' : ''}`}
      style={{
        display: 'inline-flex',
        'align-items': 'center',
        'justify-content': 'center',
        width: cssSize(),
        height: cssSize(),
        translate: detach.state() === 'pending' ? `${detach.offset().x}px ${detach.offset().y}px` : undefined,
      }}
    >
      <Show when={detach.showPlaceholder()}>
        <VinylDetachGhost size={currentSize()} onRecall={detach.recall} />
      </Show>
      {/* 💥 黑胶边缘星轨粒子发射器 (播放中或一键火力全开激活) */}
      <Show when={shouldRenderMainParticles()}>
        <Show keyed when={particleMountKey()}>
          {() => (
            <MusicParticles
              active={props.active}
              isPlaying={isPlaying() || (isFirepowerEnabled() && props.enableParticles !== false)}
              beatIntensity={isPlaying() ? 1.0 : 0.45}
              type={resolvedParticleEffect()}
              color={resolvedParticleColor()}
              colors={resolvedParticleColors()}
              currentLyricText={props.currentLyricText}
              onActiveTypeChange={props.onActiveParticleChange as any}
              size={discWidth()}
              sizeOffset={props.sizeOffset}
              windSpeed={props.windSpeed}
              weatherType={props.weatherType}
            />
          )}
        </Show>
      </Show>

      {/* 🔥 一键火力全开：伴生流光星轨微粒 (仅当用户主动开启火力全开，且当前唱片未渲染主粒子时激活) */}
      <Show when={shouldRenderFirepowerCompanion()}>
        <FirepowerCompanion
          size={currentSize()}
          discWidth={discWidth()}
          particleColor={resolvedParticleColor()}
          colors={resolvedParticleColors()}
          isPlaying={isPlaying()}
        />
      </Show>

      <div
        ref={containerRef}
        class={`vinyl-disc-container ${isPlaying() ? 'spinning' : ''} ${props.interactive ? 'is-interactive' : ''} ${props.active ? 'is-active' : ''} vinyl-disc-${props.variant || 'large'}`}
        style={{
          width: '100%',
          height: '100%',
          'z-index': 10,
          ...props.style,
          visibility: detach.showPlaceholder() ? 'hidden' : undefined,
        }}
        onClick={(e) => props.onClick?.(e)}
        onDblClick={(e) => props.onDblClick?.(e)}
        onContextMenu={(e) => props.onContextMenu?.(e)}
      >
        <div class="vinyl-outer-grooves">
          <VinylCenterCover
            fallbackBg={fallbackBgStyle()}
            networkUrl={activeNetworkCover()}
            iconSize={getIconSize()}
            playing={isPlaying()}
            interactive={props.interactive}
          />
        </div>
      </div>
    </div>
  );
}

export default VinylDisc;
