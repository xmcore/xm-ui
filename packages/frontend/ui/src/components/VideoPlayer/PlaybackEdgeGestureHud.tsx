import { Show } from 'solid-js';

export type PlaybackGestureKind = 'brightness' | 'volume';

export function PlaybackEdgeGestureHud(props: {
  kind: PlaybackGestureKind | null;
  value: number;
  visible: boolean;
  side: 'left' | 'right';
}) {
  const pct = () => Math.round(Math.min(100, Math.max(0, props.value * 100)));
  const icon = () =>
    props.kind === 'brightness' ? 'i-carbon-brightness-contrast' : 'i-carbon-volume-up';

  return (
    <Show when={props.visible && props.kind}>
      <div
        class={[
          'absolute top-1/2 -translate-y-1/2 z-[28] pointer-events-none flex items-center justify-center',
          props.side === 'left' ? 'left-4' : 'right-4',
        ]}
      >
        <div class="w-[52px] rounded-2xl bg-[rgba(0,0,0,0.38)] border border-[rgba(255,255,255,0.14)] px-2.5 py-3 flex flex-col items-center gap-2 shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
          <span class={`${icon()} text-lg text-[rgba(255,255,255,0.92)]`} />
          <div class="relative w-2 h-[88px] rounded-full bg-[rgba(255,255,255,0.14)] overflow-hidden">
            <div
              class="absolute bottom-0 left-0 right-0 rounded-full bg-[var(--brand,#e11d48)] transition-[height] duration-75"
              style={{ height: `${pct()}%` }}
            />
          </div>
          <span class="text-[10px] font-mono text-[rgba(255,255,255,0.75)] tabular-nums">{pct()}%</span>
        </div>
      </div>
    </Show>
  );
}