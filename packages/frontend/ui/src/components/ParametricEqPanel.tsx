import { For, createMemo } from '../utils/solidCompat';
import { Button } from './Button';
import { Select } from './Select';
import { Switch } from './Switch';
import { RangeSlider } from './RangeSlider';
import { Tag } from './Tag';

export interface EqPresetOption {
  label: string;
  value: string;
  gains: number[];
}

export interface ParametricEqPanelProps {
  /** 10 段增益值 (dB, -12 ~ +12) */
  gains: number[];
  /** 频段增益变更 */
  onChange?: (gains: number[]) => void;
  /** 当前预设 key */
  preset?: string;
  /** 可选预设列表 */
  presets?: EqPresetOption[];
  /** 预设切换回调 */
  onPresetChange?: (preset: string, gains: number[]) => void;
  /** 是否启用均衡器 */
  enabled?: boolean;
  /** 开关均衡器回调 */
  onToggleEnabled?: (enabled: boolean) => void;
  /** 禁用态 */
  disabled?: boolean;
  class?: string;
}

export const EQ_BAND_LABELS = [
  '31Hz', '62Hz', '125Hz', '250Hz', '500Hz',
  '1kHz', '2kHz', '4kHz', '8kHz', '16kHz',
];

export const DEFAULT_EQ_PRESETS: EqPresetOption[] = [
  { label: '原声直出', value: 'flat', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { label: '重低音增强', value: 'bass', gains: [6, 5, 4, 2, 0, 0, 1, 2, 2, 1] },
  { label: '人声清澈', value: 'vocal', gains: [-2, -1, 0, 2, 4, 4, 3, 2, 1, 0] },
  { label: '影院环绕', value: 'cinema', gains: [4, 3, 1, 0, -1, 1, 3, 4, 4, 3] },
  { label: '深夜护耳', value: 'night', gains: [-4, -2, 0, 2, 2, 1, 0, -2, -4, -5] },
];

export function ParametricEqPanel(props: ParametricEqPanelProps) {
  const presets = () => props.presets ?? DEFAULT_EQ_PRESETS;
  const enabled = () => props.enabled ?? true;

  const normalizedGains = createMemo(() => {
    const g = props.gains ?? [];
    return EQ_BAND_LABELS.map((_, idx) => {
      const val = g[idx] ?? 0;
      return Math.max(-12, Math.min(12, val));
    });
  });

  const curvePath = createMemo(() => {
    const pts = normalizedGains().map((db, idx) => {
      const x = 16 + idx * 32;
      const y = 36 - (db / 12) * 26;
      return `${x},${y.toFixed(1)}`;
    });
    return `M ${pts.join(' L ')}`;
  });

  const handleBandChange = (idx: number, val: number) => {
    const next = [...normalizedGains()];
    next[idx] = val;
    props.onChange?.(next);
  };

  const handlePresetSelect = (val: string | number) => {
    const key = String(val);
    const found = presets().find((p) => p.value === key);
    if (found) {
      props.onPresetChange?.(found.value, [...found.gains]);
      props.onChange?.([...found.gains]);
    }
  };

  const handleReset = () => {
    const flat = new Array(10).fill(0);
    props.onPresetChange?.('flat', flat);
    props.onChange?.(flat);
  };

  return (
    <div class={['rounded-xl border border-gray-200 bg-white p-4 space-y-4', props.class]}>
      <div class="flex items-center justify-between gap-3 flex-wrap">
        <div class="flex items-center gap-2.5">
          <span class="i-carbon-settings-adjust text-base text-[var(--brand)]" />
          <span class="text-sm font-semibold text-gray-900">10 段参量均衡器</span>
          <Tag size="sm" type={enabled() ? 'brand' : 'default'}>
            {enabled() ? '已激活' : '旁路'}
          </Tag>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <div class="w-36">
            <Select
              size="sm"
              value={props.preset ?? 'flat'}
              options={presets().map((p) => ({ label: p.label, value: p.value }))}
              onChange={handlePresetSelect}
              disabled={props.disabled}
            />
          </div>
          <Button size="sm" variant="ghost" onClick={handleReset} disabled={props.disabled}>
            归零
          </Button>
          <Switch
            size="sm"
            checked={enabled()}
            onChange={(val) => props.onToggleEnabled?.(val)}
            disabled={props.disabled}
          />
        </div>
      </div>

      {/* 频响曲线预览 */}
      <div class="rounded-lg bg-[#f9fafb] border border-gray-100 px-3 py-2">
        <svg viewBox="0 0 320 72" class="w-full h-16 overflow-visible">
          <line x1="8" y1="36" x2="312" y2="36" stroke="#e5e7eb" stroke-dasharray="3 3" stroke-width="1" />
          <path
            d={curvePath()}
            fill="none"
            stroke={enabled() ? 'var(--brand)' : '#9ca3af'}
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </div>

      {/* 10 段增益滑块矩阵 */}
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
        <For each={normalizedGains()} keyed={false}>
          {(gain, idx) => (
            <RangeSlider
              size="sm"
              min={-12}
              max={12}
              step={0.5}
              value={gain()}
              label={EQ_BAND_LABELS[idx]}
              valueFormat={(v) => `${v > 0 ? '+' : ''}${v} dB`}
              disabled={props.disabled || !enabled()}
              onChange={(v) => handleBandChange(idx, v)}
            />
          )}
        </For>
      </div>
    </div>
  );
}
