import { Show } from 'solid-js';

export interface VideoPlayerNoticeProps {
  modeNotice: string;
  currentPlayMode: string;
}

export function VideoPlayerNotice(props: VideoPlayerNoticeProps) {
  return (
    <Show when={props.modeNotice}>
      <div class="absolute inset-0 flex items-center justify-center pointer-events-none z-30 transition-opacity">
        <div class="px-3.5 py-1.5 rounded-xl bg-[rgba(0,0,0,0.78)] border border-[rgba(255,255,255,0.18)] backdrop-blur-md flex items-center gap-2 text-white shadow-2xl">
          <span
            class={
              props.currentPlayMode === 'single'
                ? 'i-carbon-repeat-one text-base text-[var(--brand,#07c160)] font-bold'
                : props.currentPlayMode === 'loop'
                ? 'i-carbon-repeat text-base text-white'
                : props.currentPlayMode === 'random'
                ? 'i-carbon-shuffle text-base text-white'
                : 'i-carbon-list text-base text-white'
            }
          />
          <span class="text-xs font-medium tracking-wide">{props.modeNotice}</span>
        </div>
      </div>
    </Show>
  );
}
