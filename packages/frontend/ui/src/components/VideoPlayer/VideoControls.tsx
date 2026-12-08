import { For, Show, createMemo, createSignal } from 'solid-js';
import { onSettled } from '../../utils/solidCompat';
import { useMobile } from '@xmcore/utils';
import type { VideoControlsProps } from './types';
import { VolumeWidget } from '../VolumeWidget';
import { ProgressBar } from '../PlayerControlBar/ProgressBar';
import { VideoBarVinyl } from './VideoBarVinyl';
import { PlaybackSpeedPicker } from '../PlayerControlBar/PlaybackSpeedPicker';
import { VideoControlsOverflowMenu, type VideoOverflowAction } from './VideoControlsOverflow';
import { splitEven, useBalancedWideSides } from './videoWideBalance';

function useModeMeta(playMode: VideoControlsProps['playMode']) {
  const currentMode = () => playMode || 'single';
  const modeIcon = () =>
    ({
      single: 'i-carbon-repeat-one text-[var(--brand,#07c160)] text-base font-bold',
      loop: 'i-carbon-repeat text-base',
      random: 'i-carbon-shuffle text-base',
      sequence: 'i-carbon-list text-base',
    }[currentMode()] || 'i-carbon-repeat-one text-base');
  const modeTitle = () =>
    ({
      single: '单片循环 (点击切换)',
      loop: '列表循环 (点击切换)',
      random: '随机播放 (点击切换)',
      sequence: '顺序播放 (点击切换)',
    }[currentMode()] || '单片循环 (点击切换)');
  return { currentMode, modeIcon, modeTitle };
}

/** 窄于此时两侧功能收进三个点。核心进度条与上一段 / 播放 / 下一段始终留在条上。 */
const COMPACT_CONTROLS_WIDTH = 560;

export function VideoControls(props: VideoControlsProps) {
  const isMobile = useMobile();
  const { modeIcon, modeTitle } = useModeMeta(props.playMode);
  const [barWidth, setBarWidth] = createSignal(0);
  let barEl: HTMLDivElement | undefined;
  onSettled(() => {
    const el = barEl;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => setBarWidth(el.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  });
  const compact = () => isMobile() || barWidth() < COMPACT_CONTROLS_WIDTH;

  const leftOverflowCore = createMemo((): VideoOverflowAction[] => [
    {
      id: 'rewind',
      icon: 'i-carbon-rewind-10',
      label: '快退 10 秒',
      onClick: () => props.onSeekRelative(-10),
    },
    {
      id: 'forward',
      icon: 'i-carbon-forward-10',
      label: '快进 10 秒',
      onClick: () => props.onSeekRelative(10),
    },
    {
      id: 'mode',
      icon: modeIcon().replace(/text-\[[^\]]+\]/g, '').trim(),
      label: modeTitle(),
      onClick: () => props.onTogglePlayMode?.(),
      hidden: !props.onTogglePlayMode && props.playMode === undefined,
    },
  ]);

  const rightOverflowCore = createMemo((): VideoOverflowAction[] => {
    const items: VideoOverflowAction[] = [];
    if (props.onToggleFavorite) {
      items.push({
        id: 'fav',
        icon: props.isFavorite ? 'i-carbon-favorite-filled' : 'i-carbon-favorite',
        label: props.isFavorite ? '取消心动收藏' : '心动收藏',
        active: props.isFavorite,
        onClick: () => props.onToggleFavorite?.(),
      });
    }
    items.push({
      id: 'speed',
      icon: 'i-carbon-meter',
      label: `倍速 ${props.speed}x`,
      children: (
        <PlaybackSpeedPicker
          speed={props.speed}
          onSpeedChange={props.onSpeedChange}
          class="!text-[var(--text-primary,#111827)]"
        />
      ),
      onClick: () => {},
    });
    items.push({
      id: 'volume',
      icon: props.muted ? 'i-carbon-volume-mute' : 'i-carbon-volume-up',
      label: '音量',
      children: (
        <VolumeWidget
          volume={props.volume}
          isMuted={props.muted}
          onVolumeChange={(vol) => props.onVolumeChange(vol)}
          onToggleMute={props.onToggleMute}
          orientation="horizontal"
          mode="inline"
          popupVariant="light"
          brandColor="var(--brand, #e11d48)"
          class="w-full !text-[var(--text-primary,#111827)]"
        />
      ),
      onClick: () => {},
    });
    if (props.onToggleFullscreen) {
      items.push({
        id: 'fs',
        icon: props.isFullscreen ? 'i-carbon-minimize' : 'i-carbon-maximize',
        label: props.isFullscreen ? '退出全屏' : '全屏',
        onClick: () => props.onToggleFullscreen?.(),
      });
    }
    return items;
  });

  const overflowSides = createMemo(() => {
    const extras = [...(props.leftOverflowActions || []), ...(props.rightOverflowActions || [])];
    const left = leftOverflowCore().filter((item) => !item.hidden);
    const right = rightOverflowCore().filter((item) => !item.hidden);
    if (!extras.length) return { left, right };
    const [evenLeft, evenRight] = splitEven([...left, ...extras, ...right].filter((item) => !item.hidden));
    return { left: evenLeft, right: evenRight };
  });

  const iconBtn =
    'w-7 h-7 rounded-full flex items-center justify-center hover:bg-[rgba(255,255,255,0.18)] active:scale-95 text-[rgba(255,255,255,0.9)] hover:text-white transition-all cursor-pointer border-0 bg-transparent shrink-0';

  const balanced = useBalancedWideSides({
    tools: () => props.sideToolItems,
    iconBtn,
    onSeekRelative: (seconds) => props.onSeekRelative(seconds),
    speed: () => props.speed,
    onSpeedChange: (speed) => props.onSpeedChange(speed),
    volume: () => props.volume,
    muted: () => props.muted,
    onVolumeChange: (volume) => props.onVolumeChange(volume),
    onToggleMute: () => props.onToggleMute(),
    fullscreen: () => Boolean(props.onToggleFullscreen),
    isFullscreen: () => Boolean(props.isFullscreen),
    onToggleFullscreen: () => props.onToggleFullscreen?.(),
  });

  return (
    <div ref={barEl} class="absolute bottom-0 left-0 right-0 z-30" onClick={(e) => e.stopPropagation()}>
      <Show when={props.metaSlot}>
        <div class="px-4 sm:px-6 pt-8 pb-1 text-white pointer-events-none">
          {props.metaSlot}
        </div>
      </Show>
      <div
        class={[
          'px-3 sm:px-4 pb-2 sm:pb-3 bg-gradient-to-t from-[rgba(0,0,0,0.88)] via-[rgba(0,0,0,0.5)] to-transparent transition-opacity duration-300 pointer-events-auto select-none',
          props.metaSlot ? 'pt-1' : 'pt-5 sm:pt-6',
          props.metaSlot && !props.visible ? 'absolute bottom-0 left-0 right-0' : '',
          {
            'opacity-100': props.visible,
            'opacity-0 pointer-events-none': !props.visible,
          },
        ]}
      >
      <div class="w-full relative px-1 sm:px-2 mb-0.5">
        <ProgressBar
          currentTime={props.currentTime}
          duration={props.duration}
          progress={props.duration > 0 ? props.currentTime / props.duration : 0}
          onSeek={(pct) => props.onSeek(pct)}
          theme="dark"
          isStandalone={true}
          variant="global"
          showWaveLyric={false}
        />
      </div>

      <Show
        when={!compact()}
        fallback={
          <div class="flex items-center justify-between gap-2 text-white px-1 mt-0.5 relative z-20">
            <div class="flex items-center gap-1 shrink-0 min-w-[2rem]">
              <VideoControlsOverflowMenu actions={overflowSides().left} ariaLabel="更多左侧操作" />
            </div>
            <div class="flex items-center justify-center shrink-0">
              <VideoBarVinyl controls={props} size={40} gap="8px" />
            </div>
            <div class="flex items-center justify-end gap-1 shrink-0 min-w-[2rem]">
              <VideoControlsOverflowMenu actions={overflowSides().right} ariaLabel="更多播放操作" />
            </div>
          </div>
        }
      >
        <div class="flex items-center justify-between gap-3 text-white px-2 mt-0.5 relative z-20">
          <div class="flex items-center gap-1.5 flex-1 min-w-0">
            <Show
              when={balanced()}
              fallback={
                <>
                  <button type="button" class={iconBtn} onClick={() => props.onSeekRelative(-10)} title="快退 10 秒">
                    <span class="i-carbon-rewind-10 text-base" />
                  </button>
                  <button type="button" class={iconBtn} onClick={() => props.onSeekRelative(10)} title="快进 10 秒">
                    <span class="i-carbon-forward-10 text-base" />
                  </button>
                  <Show when={props.customLeftSlot}>{props.customLeftSlot}</Show>
                </>
              }
            >
              {(pack) => <For each={pack().left}>{(node) => node}</For>}
            </Show>
          </div>
          <div class="flex items-center justify-center gap-1.5 shrink-0">
            <button
              type="button"
              class="w-8 h-8 rounded-full flex items-center justify-center text-[rgba(255,255,255,0.85)] hover:text-white hover:bg-[rgba(255,255,255,0.15)] active:scale-90 transition-all cursor-pointer border-0 bg-transparent"
              onClick={(e) => {
                e.stopPropagation();
                props.onTogglePlayMode?.();
              }}
              title={modeTitle()}
            >
              <span class={modeIcon()} />
            </button>
            <VideoBarVinyl controls={props} size={44} gap="10px" />
            <button
              type="button"
              class={[
                'w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer border-0 bg-transparent active:scale-90',
                props.isFavorite
                  ? 'text-[var(--brand,#e11d48)] hover:bg-[rgba(225,29,72,0.15)]'
                  : 'text-[rgba(255,255,255,0.8)] hover:text-white hover:bg-[rgba(255,255,255,0.15)]',
              ]}
              onClick={() => props.onToggleFavorite?.()}
              title={props.isFavorite ? '已加入心动收藏，点击取消' : '心动收藏'}
            >
              <span class={props.isFavorite ? 'i-carbon-favorite-filled text-base' : 'i-carbon-favorite text-base'} />
            </button>
          </div>
          <div class="flex items-center justify-end gap-2 flex-1 min-w-0">
            <Show
              when={balanced()}
              fallback={
                <>
                  <Show when={props.customActionsSlot}>{props.customActionsSlot}</Show>
                  <PlaybackSpeedPicker speed={props.speed} onSpeedChange={props.onSpeedChange} class="text-white" />
                  <VolumeWidget
                    volume={props.volume}
                    isMuted={props.muted}
                    onVolumeChange={(vol) => props.onVolumeChange(vol)}
                    onToggleMute={props.onToggleMute}
                    orientation="vertical"
                    brandColor="var(--brand, #e11d48)"
                    class="w-8 h-8 rounded-full hover:bg-[rgba(255,255,255,0.18)] text-white shrink-0"
                  />
                  <Show when={props.onToggleFullscreen}>
                    <button type="button" class={iconBtn} onClick={props.onToggleFullscreen} title="全屏">
                      <Show when={props.isFullscreen} fallback={<span class="i-carbon-maximize text-base" />}>
                        <span class="i-carbon-minimize text-base" />
                      </Show>
                    </button>
                  </Show>
                </>
              }
            >
              {(pack) => <For each={pack().right}>{(node) => node}</For>}
            </Show>
          </div>
        </div>
      </Show>
      </div>
    </div>
  );
}