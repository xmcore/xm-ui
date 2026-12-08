import { Show, type Component } from '../utils/solidCompat';

export const VoiceSelectorPreviewRing: Component<{
  loading: boolean;
  playing: boolean;
  playProgress: number;
}> = (props) => (
  <Show when={props.loading || props.playing}>
    <svg class="absolute inset-0 w-full h-full -rotate-90 pointer-events-none scale-[1.08]" viewBox="0 0 28 28">
      <circle cx="14" cy="14" r="12.5" fill="none" stroke="var(--brand-10)" stroke-width="1.5" />
      <circle
        cx="14"
        cy="14"
        r="12.5"
        fill="none"
        stroke="var(--brand)"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-dasharray={78.5}
        stroke-dashoffset={props.loading ? 55 : 78.5 - (78.5 * props.playProgress) / 100}
        class={props.loading ? 'animate-[spin_1s_linear_infinite]' : 'transition-[stroke-dashoffset] duration-150'}
        style={props.loading ? { 'transform-origin': '14px 14px' } : undefined}
      />
    </svg>
  </Show>
);