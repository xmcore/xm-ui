import { For, Show, createMemo } from '../utils/solidCompat';
import { Tag } from './Tag';

export interface AudioSpectrumMeterProps {
  /** 归一化频谱柱数组 (0~1)，默认展示 24 频段 */
  levels?: number[];
  /** 左声道峰值电平 (0~1) */
  leftLevel?: number;
  /** 右声道峰值电平 (0~1) */
  rightLevel?: number;
  /** 实时网络/端到端延迟 (ms) */
  latencyMs?: number;
  /** 当前采样率 (Hz) */
  sampleRate?: number;
  /** 是否处于实时采集/广播中 */
  active?: boolean;
  /** 展示模式 */
  mode?: 'combined' | 'spectrum' | 'vu';
  /** 频谱区高度 (px) */
  height?: number;
  /** 标题 */
  title?: string;
  class?: string;
}

const DEFAULT_IDLE_BANDS = [
  0.08, 0.12, 0.16, 0.14, 0.19, 0.22, 0.18, 0.15,
  0.2, 0.25, 0.21, 0.17, 0.14, 0.18, 0.22, 0.19,
  0.15, 0.12, 0.16, 0.13, 0.1, 0.09, 0.08, 0.06,
];

function clamp01(v: number | undefined): number {
  if (typeof v !== 'number' || Number.isNaN(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

export function AudioSpectrumMeter(props: AudioSpectrumMeterProps) {
  const mode = () => props.mode ?? 'combined';
  const height = () => props.height ?? 112;
  const active = () => props.active ?? false;
  const leftPct = () => Math.round(clamp01(props.leftLevel) * 100);
  const rightPct = () => Math.round(clamp01(props.rightLevel) * 100);

  const bands = createMemo(() => {
    const raw = props.levels;
    if (raw && raw.length > 0) {
      return raw.map((v) => clamp01(v));
    }
    return active() ? DEFAULT_IDLE_BANDS.map((v) => v * 1.6) : DEFAULT_IDLE_BANDS.map((v) => v * 0.45);
  });

  const latencyTagType = createMemo(() => {
    const ms = props.latencyMs;
    if (typeof ms !== 'number') return 'default' as const;
    if (ms <= 60) return 'brand' as const;
    return 'warning' as const;
  });

  return (
    <div class={['rounded-xl border border-gray-200 bg-white p-4 space-y-3', props.class]}>
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <div class="flex items-center gap-2">
          <span
            class={[
              'inline-block w-2 h-2 rounded-full',
              active() ? 'bg-[var(--brand)] animate-pulse' : 'bg-gray-300',
            ]}
          />
          <span class="text-xs font-semibold text-gray-900">
            {props.title ?? '实时声学频谱与电平监控'}
          </span>
        </div>
        <div class="flex items-center gap-1.5">
          <Show when={typeof props.sampleRate === 'number'}>
            <Tag size="sm" type="default">
              {((props.sampleRate ?? 48000) / 1000).toFixed(1)} kHz
            </Tag>
          </Show>
          <Show when={typeof props.latencyMs === 'number'}>
            <Tag size="sm" type={latencyTagType()}>
              {Math.round(props.latencyMs ?? 0)} ms
            </Tag>
          </Show>
          <Tag size="sm" type={active() ? 'brand' : 'default'}>
            {active() ? '实时传输' : '待机'}
          </Tag>
        </div>
      </div>

      <Show when={mode() === 'combined' || mode() === 'spectrum'}>
        <div
          class="w-full rounded-lg bg-[#f9fafb] border border-gray-100 px-3 py-2 flex items-end gap-1"
          style={{ height: `${height()}px` }}
        >
          <For each={bands()} keyed={false}>
            {(level) => {
              const pct = () => Math.max(6, Math.round(level() * 100));
              return (
                <div class="flex-1 h-full flex items-end">
                  <div
                    class="w-full rounded-t-sm transition-all duration-75"
                    style={{
                      height: `${pct()}%`,
                      background: active()
                        ? 'linear-gradient(180deg, var(--brand) 0%, rgba(var(--brand-rgb), 0.35) 100%)'
                        : '#d1d5db',
                    }}
                  />
                </div>
              );
            }}
          </For>
        </div>
      </Show>

      <Show when={mode() === 'combined' || mode() === 'vu'}>
        <div class="space-y-1.5">
          <div class="flex items-center gap-2 text-[11px] text-gray-500">
            <span class="w-5 font-mono font-semibold text-gray-700">L</span>
            <div class="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-75 bg-[var(--brand)]"
                style={{ width: `${leftPct()}%` }}
              />
            </div>
            <span class="w-9 text-right font-mono">{leftPct()}%</span>
          </div>
          <div class="flex items-center gap-2 text-[11px] text-gray-500">
            <span class="w-5 font-mono font-semibold text-gray-700">R</span>
            <div class="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
              <div
                class="h-full rounded-full transition-all duration-75 bg-[var(--brand)]"
                style={{ width: `${rightPct()}%` }}
              />
            </div>
            <span class="w-9 text-right font-mono">{rightPct()}%</span>
          </div>
        </div>
      </Show>
    </div>
  );
}
