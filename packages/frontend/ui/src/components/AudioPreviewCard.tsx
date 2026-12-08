import { createSignal, onCleanup, Show } from 'solid-js';
import { AudioWave } from './AudioWave';

// 全局单例音频管理器：确保同一时间只有一个音频卡片在发声
let activeAudioInstance: HTMLAudioElement | null = null;
let activeStopCallback: (() => void) | null = null;

export interface AudioPreviewCardProps {
  /** 音频标题 */
  title: string;
  /** 音频播放链接或本地路径 */
  src: string;
  /** 副标题或分类标签 */
  category?: string;
  /** 扩展描述或文件大小/格式 */
  extra?: string;
  /** 自定义类名 */
  class?: string;
  /** 播放状态变更回调 */
  onPlayStateChange?: (playing: boolean) => void;
}

/**
 * AudioPreviewCard - 星码行空全生态通用音频微试听卡片
 * 1. 独创全局单例互斥：播放当前音频时自动切断其他卡片的播放，防止重叠炸耳
 * 2. 动态内嵌 AudioWave 声学跳动波形
 * 3. 严格遵守零 Emoji 铁律，纯 UnoCSS 图标驱动
 * 4. 100% 绑定 var(--brand) 品牌令牌
 */
export function AudioPreviewCard(props: AudioPreviewCardProps) {
  const [isPlaying, setIsPlaying] = createSignal(false);
  const [duration, setDuration] = createSignal<number>(0);
  const [currentTime, setCurrentTime] = createSignal<number>(0);
  let audioEl: HTMLAudioElement | undefined;

  const formatTime = (secs: number) => {
    if (!secs || isNaN(secs)) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const stopPlayback = () => {
    if (audioEl) {
      audioEl.pause();
      audioEl.currentTime = 0;
    }
    setIsPlaying(false);
    props.onPlayStateChange?.(false);
  };

  const togglePlay = () => {
    if (!audioEl) return;

    if (isPlaying()) {
      stopPlayback();
      if (activeAudioInstance === audioEl) {
        activeAudioInstance = null;
        activeStopCallback = null;
      }
    } else {
      // 停止上一个正在播放的卡片
      if (activeStopCallback && activeStopCallback !== stopPlayback) {
        activeStopCallback();
      }
      activeAudioInstance = audioEl;
      activeStopCallback = stopPlayback;

      audioEl.play().then(() => {
        setIsPlaying(true);
        props.onPlayStateChange?.(true);
      }).catch(() => {
        setIsPlaying(false);
      });
    }
  };

  onCleanup(() => {
    if (activeAudioInstance === audioEl) {
      stopPlayback();
      activeAudioInstance = null;
      activeStopCallback = null;
    }
  });

  return (
    <div
      class={[
        'group relative flex items-center gap-3 p-2.5 rounded-lg border transition-all duration-200',
        'bg-white hover:border-[var(--brand)] hover:shadow-sm',
        isPlaying() ? 'border-[var(--brand)] bg-[rgba(var(--brand-rgb),0.02)]' : 'border-gray-200',
        props.class || '',
      ].filter(Boolean).join(' ')}
    >
      <audio
        ref={audioEl}
        src={props.src}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onEnded={stopPlayback}
      />

      {/* 播放/暂停控制按钮 */}
      <button
        type="button"
        onClick={togglePlay}
        class={[
          'w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer',
          isPlaying()
            ? 'bg-[var(--brand)] text-white shadow-sm'
            : 'bg-gray-100 text-gray-700 hover:bg-[var(--brand)] hover:text-white',
        ].join(' ')}
        title={isPlaying() ? '暂停试听' : '点击试听'}
      >
        <Show when={isPlaying()} fallback={<span class="i-carbon-play-filled-alt text-base ml-0.5" />}>
          <span class="i-carbon-pause-filled text-base" />
        </Show>
      </button>

      {/* 文本信息与音频声波 */}
      <div class="flex-1 min-w-0 flex flex-col justify-center gap-1">
        <div class="flex items-center justify-between gap-2">
          <span
            class="text-xs font-semibold text-gray-900 truncate"
            title={props.title}
          >
            {props.title}
          </span>
          <Show when={props.category}>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500 font-mono shrink-0">
              {props.category}
            </span>
          </Show>
        </div>

        <div class="flex items-center justify-between text-[11px] text-gray-500">
          <Show
            when={isPlaying()}
            fallback={
              <span class="font-mono text-[10px] text-gray-400">
                {formatTime(duration())}
                {props.extra ? ` · ${props.extra}` : ''}
              </span>
            }
          >
            <div class="flex items-center gap-2">
              <AudioWave
                isPlaying={true}
                bars={10}
                barWidth={2}
                gap={1.5}
                height={12}
                color="var(--brand)"
              />
              <span class="font-mono text-[10px] text-[var(--brand)]">
                {formatTime(currentTime())} / {formatTime(duration())}
              </span>
            </div>
          </Show>
        </div>
      </div>
    </div>
  );
}
