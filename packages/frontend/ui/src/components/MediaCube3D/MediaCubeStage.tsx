/**
 * MediaCubeStage.tsx — 3D 立体媒体魔方通用视听舞台
 * 默认采用「3×3×3 音律磁悬浮真魔方 + 内部粒子星核」（六面纯粹高清专辑封面 + 下方克制悬浮空间 HUD）；
 * 当业务方显式传入 `variant="classic"` 或自定义六面 `slots` 时兼容原 CSS 六面卡片舞台。
 * 严格遵循 SolidJS 2.0 双参 createEffect / onSettled 与单文件 ≤ 300 行死锁规范。
 */
import { createSignal, createMemo, createEffect, onSettled, Show, type JSX } from '../../utils/solidCompat';
import { subscribePlaybackVisualTick } from '@xmcore/utils';
import { useKeepAliveActive } from '../KeepAlive';
import { MediaCube3D } from './MediaCube3D';
import { RubikMediaCube, type RubikMediaCubeHandle } from './RubikMediaCube';
import { ScrollRail } from '../ScrollRail';
import type { MediaCubeFaceId } from './types';

export interface MediaCubeStageItem {
  id: string | number;
  title: string;
  artist?: string;
  subtitle?: string;
  album?: string;
  format?: string;
  coverUrl?: string;
  isFavorite?: boolean;
  [key: string]: any;
}

export interface MediaCubeStageProps {
  /** 当前主控播放的媒体实体 */
  activeItem?: MediaCubeStageItem | null;
  /** 可选的媒体列表（传入时才在底部渲染快捷轨道） */
  items?: MediaCubeStageItem[];
  /** 是否正在播放中 */
  isPlaying?: boolean;
  /** 组件激活状态（支持 KeepAlive 保活休眠） */
  active?: boolean | (() => boolean);
  /** 魔方引擎形态：默认 'rubik'（3×3×3 磁悬浮粒子核真魔方），'classic' 为 CSS 六面卡片 */
  variant?: 'rubik' | 'classic';
  /** 可选实时频谱高低频采样函数（注入后由真实鼓点驱动 27 块磁悬浮呼吸张合） */
  sampleAudio?: () => { bass: number; treble: number };
  /** 播放/暂停触发回调 */
  onTogglePlay?: () => void;
  /** 收藏/取消收藏触发回调 */
  onToggleFavorite?: (item: MediaCubeStageItem) => void;
  /** 选择列表项回调 */
  onSelectItem?: (item: MediaCubeStageItem) => void;
  /** 双击播放列表项回调 */
  onPlayItem?: (item: MediaCubeStageItem) => void;
  /** 当前歌词句（3D 环绕光带正前方，带卡拉 OK 扫光） */
  currentLyricText?: string;
  /** 下一句歌词（光带右后方预载，换句时绕到正面） */
  nextLyricText?: string;
  /** 当前句时长（秒），驱动扫光速度 */
  lyricLineDuration?: number;
  /** 无 LRC 时标记 false，光带改为曲名 / 艺术家缓慢巡游 */
  hasTimedLyrics?: boolean;
  /** 魔方尺寸（classic 模式），默认 280 */
  size?: number;
  /** rubik 模式撑满容器：取消 540×460 视口上限与舞台内边距（桌面悬浮件等自定尺寸场景） */
  fill?: boolean;
  /** 发光主题色，默认 var(--brand, #e11d48) */
  glowColor?: string;
  /** rubik 引擎就绪回调（打乱 / 还原 / 读取环视姿态） */
  onCubeReady?: (handle: RubikMediaCubeHandle) => void;
  /** rubik 首个带封面的画面上屏后回调（桌面悬浮件据此回执「内容已就绪」） */
  onCubeFirstFrame?: () => void;
  /** rubik 初始环视姿态（跨窗口接力时保持角度连续） */
  initialRotation?: { rotX: number; rotY: number };
  /** 自定义特定面插槽覆盖（classic 模式） */
  slots?: Partial<Record<MediaCubeFaceId, JSX.Element>>;
  class?: string;
  style?: JSX.CSSProperties | string;
}

export function MediaCubeStage(props: MediaCubeStageProps) {
  const isKeepAliveActive = useKeepAliveActive();
  const isComponentActive = () => {
    if (props.active !== undefined) {
      return typeof props.active === 'function' ? props.active() : Boolean(props.active);
    }
    return isKeepAliveActive();
  };

  const isPlaying = () => Boolean(props.isPlaying);
  const activeMedia = () => props.activeItem || null;
  const coverUrl = () => activeMedia()?.coverUrl || '';
  const useRubikMode = () => {
    if (props.variant) return props.variant === 'rubik';
    return !props.slots;
  };

  const [rhythmEnergy, setRhythmEnergy] = createSignal(0);
  let unsubscribeVisual: (() => void) | null = null;

  const syncRhythmLoop = (playing: boolean, active: boolean) => {
    unsubscribeVisual?.();
    unsubscribeVisual = null;
    const docHidden = typeof document !== 'undefined' && document.hidden;
    if (playing && active && !docHidden) {
      unsubscribeVisual = subscribePlaybackVisualTick((now) => {
        const t = now * 0.006;
        const wave = Math.abs(Math.sin(t) * 0.5 + Math.cos(t * 1.6) * 0.35);
        setRhythmEnergy(wave);
      });
    } else {
      setRhythmEnergy(0);
    }
  };

  createEffect(
    () => ({ playing: isPlaying(), active: isComponentActive() }),
    ({ playing, active }) => {
      syncRhythmLoop(playing, active);
    },
  );

  onSettled(() => {
    const onVisibility = () => syncRhythmLoop(isPlaying(), isComponentActive());
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      unsubscribeVisual?.();
      unsubscribeVisual = null;
    };
  });

  return (
    <div
      class={`w-full h-full flex flex-col items-center justify-center ${props.fill ? '' : 'px-4 py-3 overflow-hidden'} box-border select-none relative ${props.class || ''}`}
      style={props.style}
    >
      {/* ════ 中轴核心：3×3×3 磁悬浮真魔方 + 粒子能量星核 ════ */}
      <div class="flex-1 w-full min-h-0 flex items-center justify-center relative">
        <Show when={activeMedia()}>
          <Show
            when={useRubikMode()}
            fallback={
              <MediaCube3D
                covers={coverUrl() ? [coverUrl()] : []}
                isPlaying={isPlaying()}
                active={isComponentActive}
                size={props.size ?? 280}
                autoRotate={true}
                rotateSpeed={isPlaying() ? 1.2 : 0.4}
                rhythmEnergy={rhythmEnergy()}
                perspective={1100}
                showGlow={true}
                glowColor={props.glowColor || 'var(--brand, #e11d48)'}
                slots={props.slots}
              />
            }
          >
            <RubikMediaCube
              coverUrl={coverUrl()}
              isPlaying={isPlaying()}
              active={isComponentActive}
              rhythmEnergy={rhythmEnergy()}
              glowColor={props.glowColor || 'var(--brand, #e11d48)'}
              sampleAudio={props.sampleAudio}
              fill={props.fill}
              onReady={props.onCubeReady}
              onFirstFrame={props.onCubeFirstFrame}
              initialRotation={props.initialRotation}
              currentLyricText={props.currentLyricText}
              nextLyricText={props.nextLyricText}
              lyricLineDuration={props.lyricLineDuration}
              hasTimedLyrics={props.hasTimedLyrics}
              lyricFallbackTitle={activeMedia()?.title}
              lyricArtist={activeMedia()?.artist || activeMedia()?.subtitle}
            />
          </Show>
        </Show>
      </div>

      {/* ════ 可选底部轨道（仅当业务传入非空 items 时渲染） ════ */}
      <Show when={props.items && props.items.length > 0}>
        <div class="w-full shrink-0 mt-2 z-10 px-1">
          <ScrollRail
            arrowVariant="dark"
            hideScrollbar={true}
            gap="gap-2"
            class="w-full"
            items={props.items!.slice(0, 40)}
            renderItem={(item) => {
              const isSelected = createMemo(() => String(activeMedia()?.id) === String(item.id));
              return (
                <div
                  class={`shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected()
                      ? 'bg-[rgba(255,255,255,0.14)] border-[var(--brand,#e11d48)] shadow-md'
                      : 'bg-[rgba(255,255,255,0.04)] border-[rgba(255,255,255,0.08)] hover:bg-[rgba(255,255,255,0.09)]'
                  }`}
                  onClick={() => {
                    props.onSelectItem?.(item);
                    props.onPlayItem?.(item);
                  }}
                >
                  <span class="text-xs truncate max-w-[120px] text-white">{item.title}</span>
                </div>
              );
            }}
          />
        </div>
      </Show>
    </div>
  );
}
