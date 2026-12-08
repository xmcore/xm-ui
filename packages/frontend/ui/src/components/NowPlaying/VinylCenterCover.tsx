import { Show } from 'solid-js';

/** 盘心封面。网络图用 img + no-referrer，桌面叠加层才能画出与窗口同一张封面。 */
export function VinylCenterCover(props: {
  fallbackBg: string;
  networkUrl?: string | null;
  iconSize: number;
  playing: boolean;
  interactive?: boolean;
}) {
  return (
    <div class="vinyl-center-cover relative overflow-hidden">
      <div
        class="absolute inset-0 bg-cover bg-center rounded-full pointer-events-none"
        style={{ 'background-image': props.fallbackBg }}
      />
      <Show when={props.networkUrl}>
        <img
          src={props.networkUrl!}
          alt=""
          draggable={false}
          referrerpolicy="no-referrer"
          class="absolute inset-0 h-full w-full rounded-full object-cover pointer-events-none"
        />
      </Show>
      <div class="vinyl-cover-grooves-overlay" />
      <div class="vinyl-center-hole">
        <svg class="vinyl-logo-svg" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 3V13.55C11.41 13.21 10.73 13 10 13C7.79 13 6 14.79 6 17C6 19.21 7.79 21 10 21C12.21 21 14 19.21 14 17V7H18V3H12Z" fill="currentColor" />
        </svg>
      </div>
      <Show when={props.interactive}>
        <div class="vinyl-play-overlay">
          <span
            class={`play-icon ${props.playing ? 'i-carbon-pause-filled' : 'i-carbon-play-filled-alt'}`}
            style={{ 'font-size': `${props.iconSize}px` }}
          />
        </div>
      </Show>
    </div>
  );
}
