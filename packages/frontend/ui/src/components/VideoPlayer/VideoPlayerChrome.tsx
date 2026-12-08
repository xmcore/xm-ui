import { Show } from 'solid-js';
import { VideoPlayerErrorOverlay } from './VideoPlayerErrorOverlay';
import { VideoPlayerNotice } from './VideoPlayerNotice';

export function VideoPlayerChrome(props: {
  poster?: string;
  title?: string;
  showPosterBg: boolean;
  buffering: boolean;
  progressiveWait?: boolean;
  retrying: boolean;
  hasError: boolean;
  hasSrc: boolean;
  playing: boolean;
  modeNotice: string;
  playMode: 'sequence' | 'loop' | 'random' | 'single';
  channelsUrl?: string;
  onOpenExternal?: () => void;
  externalActionLabel?: string;
  errorTitle?: string;
  errorDescription?: string;
  onRetry?: () => void;
  hideCenterPlay?: boolean;
  silentError?: boolean;
}) {
  return (
    <>
      <Show when={props.showPosterBg}>
        <div class="absolute inset-0 overflow-hidden pointer-events-none z-0">
          <img
            src={props.poster}
            alt={props.title || '视频海报'}
            class="w-full h-full object-cover blur-xl scale-110 opacity-40 select-none"
            referrerPolicy="no-referrer"
          />
        </div>
      </Show>
      <Show when={(props.buffering || (props.progressiveWait && props.retrying && !props.hasError)) && !props.hasError && props.hasSrc}>
        {/* 非全屏深色压屏：仅保留轻量指示，避免整屏变暗打断观感 */}
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div class="px-3 py-2 rounded-full bg-[rgba(0,0,0,0.45)] backdrop-blur-sm flex items-center gap-2 text-[rgba(255,255,255,0.9)]">
            <span class="i-carbon-circle-dash animate-spin text-base text-[var(--brand,#07c160)]" />
            <span class="text-[11px] font-medium">
              {props.progressiveWait ? '正在加载可播放数据...' : '缓冲中...'}
            </span>
          </div>
        </div>
      </Show>
      <VideoPlayerNotice modeNotice={props.modeNotice} currentPlayMode={props.playMode} />
      <Show when={!props.silentError && (props.hasError || (!props.hasSrc && Boolean(props.channelsUrl)))}>
        <VideoPlayerErrorOverlay
          isRetrying={props.retrying}
          channelsUrl={props.channelsUrl}
          onOpenExternal={props.onOpenExternal}
          externalActionLabel={props.externalActionLabel}
          errorTitle={props.errorTitle}
          errorDescription={props.errorDescription}
          onRetry={props.onRetry}
        />
      </Show>
      <Show when={!props.hideCenterPlay && !props.playing && !props.buffering && !props.hasError}>
        <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
          <div class="w-14 h-14 rounded-full bg-[rgba(0,0,0,0.5)] backdrop-blur-sm border border-[rgba(255,255,255,0.2)] flex items-center justify-center text-white shadow-xl transition-transform transform group-hover:scale-105">
            <span class="i-carbon-play-filled-alt text-2xl ml-0.5" />
          </div>
        </div>
      </Show>
    </>
  );
}
