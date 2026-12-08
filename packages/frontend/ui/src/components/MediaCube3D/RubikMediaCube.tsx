/**
 * RubikMediaCube.tsx — 3×3×3 音律磁悬浮真魔方 + 内部粒子能量核声明式组件
 * 严格遵循 SolidJS 2.0 规范（双参 createEffect、onSettled 返回清理函数、零禁区调用）
 * 单文件严格 ≤ 300 行
 */
import { createSignal, createEffect, onSettled, Show, type JSX } from '../../utils/solidCompat';
import { useKeepAliveActive } from '../KeepAlive';
import type { RubikMediaCubeEngine } from './rubik/RubikMediaCubeEngine';

export interface RubikMediaCubeHandle {
  scramble: () => void;
  solve: () => void;
  /** 当前环视姿态（跨窗口接力时交给另一侧的 initialRotation） */
  getRotation: () => { rotX: number; rotY: number };
  /** 当前画面快照（data URL，带透明通道）；取不到返回 null。跨窗口接力时作为对面的首帧海报 */
  capturePoster: () => string | null;
}

export interface RubikMediaCubeProps {
  coverUrl?: string;
  isPlaying?: boolean;
  active?: boolean | (() => boolean);
  rhythmEnergy?: number;
  glowColor?: string;
  sampleAudio?: () => { bass: number; treble: number };
  /** 当前歌词句（环绕光带正前方字槽，带卡拉 OK 扫光） */
  currentLyricText?: string;
  /** 下一句（光带右后方字槽，换句时绕到正面） */
  nextLyricText?: string;
  /** 当前句时长（秒），驱动扫光速度；缺省 4 秒 */
  lyricLineDuration?: number;
  /** 无歌词时的曲名兜底 */
  lyricFallbackTitle?: string;
  lyricArtist?: string;
  hasTimedLyrics?: boolean;
  onScrambleStateChange?: (scrambled: boolean) => void;
  onReady?: (handle: RubikMediaCubeHandle) => void;
  /** 首个「封面已贴好」的画面真正上屏后回调一次（比 onReady 晚：onReady 时引擎刚建好，画面还是占位色） */
  onFirstFrame?: () => void;
  /** 初始环视姿态（仅创建时读取一次） */
  initialRotation?: { rotX: number; rotY: number };
  /** 撑满容器：取消 540×460 视口上限与 260px 最小高度（桌面悬浮件等自定尺寸场景） */
  fill?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

export function RubikMediaCube(props: RubikMediaCubeProps) {
  const isKeepAliveActive = useKeepAliveActive();
  const isComponentActive = () => {
    if (props.active !== undefined) {
      return typeof props.active === 'function' ? props.active() : Boolean(props.active);
    }
    return isKeepAliveActive();
  };

  let hostRef: HTMLDivElement | undefined;
  const [engine, setEngine] = createSignal<RubikMediaCubeEngine | null>(null);
  const [webglFailed, setWebglFailed] = createSignal(false);

  onSettled(() => {
    let cancelled = false;
    let instance: RubikMediaCubeEngine | null = null;

    import('./rubik/RubikMediaCubeEngine')
      .then(({ RubikMediaCubeEngine: EngineClass }) => {
        if (cancelled || !hostRef) return;
        try {
          instance = new EngineClass({
            container: hostRef,
            accentColor: props.glowColor,
            sampleAudio: props.sampleAudio,
            onScrambleStateChange: props.onScrambleStateChange,
            initialRotation: props.initialRotation,
          });
          instance.setCoverUrl(props.coverUrl || '', false);
          instance.setPlaybackState(Boolean(props.isPlaying), props.rhythmEnergy ?? 0);
          instance.setActive(isComponentActive());
          setEngine(instance);
          props.onReady?.({
            scramble: () => instance?.scramble(),
            solve: () => instance?.solve(),
            getRotation: () => instance?.getRotation() ?? { rotX: -0.3, rotY: 0.62 },
            capturePoster: () => instance?.capturePoster() ?? null,
          });
          instance.whenFirstFrame(() => props.onFirstFrame?.());
        } catch (err) {
          console.warn('[RubikMediaCube] WebGL 初始化降级:', err);
          setWebglFailed(true);
        }
      })
      .catch(() => setWebglFailed(true));

    return () => {
      cancelled = true;
      setEngine(null);
      instance?.dispose();
      instance = null;
    };
  });

  // 双参两阶段 Effect 1：同步封面纹理与切歌粒子漩涡重组
  createEffect(
    () => ({ inst: engine(), url: props.coverUrl || '' }),
    ({ inst, url }) => {
      inst?.setCoverUrl(url, true);
    },
  );

  // 双参两阶段 Effect 2：同步播放态与节拍脉冲能量
  createEffect(
    () => ({
      inst: engine(),
      playing: Boolean(props.isPlaying),
      energy: props.rhythmEnergy ?? 0,
    }),
    ({ inst, playing, energy }) => {
      inst?.setPlaybackState(playing, energy);
    },
  );

  // 双参两阶段 Effect 3：KeepAlive 激活/后台休眠切换
  createEffect(
    () => ({ inst: engine(), active: isComponentActive() }),
    ({ inst, active }) => {
      inst?.setActive(active);
    },
  );

  createEffect(
    () => ({
      inst: engine(),
      line: props.currentLyricText || '',
      fallback: props.lyricFallbackTitle || '',
      nextLine: props.nextLyricText || '',
      artist: props.lyricArtist || '',
      hasTimed: Boolean(props.hasTimedLyrics),
      lineDuration: props.lyricLineDuration,
    }),
    ({ inst, line, fallback, nextLine, artist, hasTimed, lineDuration }) => {
      inst?.setLyricLine(line, fallback, {
        nextLine,
        artist,
        hasTimedLyrics: hasTimed,
        lineDuration,
      });
    },
  );

  return (
    <div
      class={`relative w-full h-full ${props.fill ? '' : 'min-h-[260px]'} flex items-center justify-center select-none ${props.class || ''}`}
      style={props.style}
    >
      {/* 底部全息能量光晕投影底座 */}
      <div
        class="pointer-events-none absolute bottom-[8%] left-1/2 -translate-x-1/2 w-[260px] sm:w-[320px] h-[52px] rounded-full transition-opacity duration-500"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(var(--brand-rgb, 225, 29, 72), 0.42) 0%, rgba(var(--brand-rgb, 225, 29, 72), 0.08) 52%, transparent 76%)',
          filter: 'blur(14px)',
          opacity: props.isPlaying ? 0.95 : 0.48,
        }}
      />

      <div
        ref={(el) => { hostRef = el; }}
        data-media-cube-viewport
        class={[
          'relative z-10 no-drag shrink-0',
          props.fill ? 'w-full h-full' : 'w-[min(100%,540px)] h-[min(100%,460px)]',
        ]}
      />

      {/* WebGL 不可用时的极简封面兜底 */}
      <Show when={webglFailed() && props.coverUrl}>
        <img
          src={props.coverUrl}
          alt=""
          referrerPolicy="no-referrer"
          class="w-56 h-56 rounded-2xl object-cover shadow-2xl relative z-20"
        />
      </Show>
    </div>
  );
}
