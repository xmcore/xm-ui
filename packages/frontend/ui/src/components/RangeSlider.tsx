import { createEffect, JSX, Show } from '../utils/solidCompat';

export interface RangeSliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  onChange?: (val: number) => void;
  onInput?: (val: number) => void;
  label?: string | JSX.Element;
  description?: string | JSX.Element;
  valueFormat?: (val: number) => string | JSX.Element;
  class?: string;
  hideValue?: boolean;
  disabled?: boolean;
}

export type SliderProps = RangeSliderProps;

export function RangeSlider(props: RangeSliderProps) {
  let inputRef: HTMLInputElement | undefined;

  const min = () => (typeof props.min === 'number' ? props.min : 0);
  const max = () => (typeof props.max === 'number' ? props.max : 100);
  const val = () => (typeof props.value === 'number' && !isNaN(props.value) ? props.value : min());
  const step = () => {
    if (typeof props.step === 'number' && props.step > 0) return props.step;
    const range = max() - min();
    if (
      (range > 0 && range <= 5) ||
      !Number.isInteger(min()) ||
      !Number.isInteger(max()) ||
      !Number.isInteger(val())
    ) {
      return 0.01;
    }
    return 1;
  };

  const pct = () => {
    const range = max() - min();
    if (range <= 0) return 0;
    return Math.max(0, Math.min(100, ((val() - min()) / range) * 100));
  };

  // 外部 value/min/max/step 改变时，单向同步到 DOM。仅在不一致时同步，避免打断用户的拖动行为 (Solid 2.0 两阶段纯净调度)
  createEffect(
    () => [val(), min(), max(), step()] as const,
    ([targetVal]) => {
      if (inputRef) {
        const currentVal = parseFloat(inputRef.value);
        if (currentVal !== targetVal) {
          inputRef.value = String(targetVal);
        }
      }
    }
  );

  return (
    <div
      class={`flex flex-col ${props.class || ''}`}
      style={props.color ? { '--brand': props.color } : undefined}
    >
      <Show when={props.label}>
        <label class="block text-sm font-bold text-[var(--text-primary,#374151)] mb-2">{props.label}</label>
      </Show>

      <style>{`
        .xm-range-slider {
          -webkit-appearance: none;
          appearance: none;
          width: 100%;
          background: transparent;
          outline: none;
          border: none !important;
          margin: 0;
          padding: 0;
        }
        .xm-range-slider::-webkit-slider-runnable-track {
          width: 100%;
          height: var(--track-height, 6px);
          border-radius: 9999px;
          border: none !important;
          background: linear-gradient(to right, var(--brand, var(--product-brand, #07c160)) 0%, var(--brand, var(--product-brand, #07c160)) var(--progress, 0%), var(--bg-hover, rgba(0,0,0,0.06)) var(--progress, 0%), var(--bg-hover, rgba(0,0,0,0.06)) 100%);
        }
        .xm-range-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          appearance: none;
          height: var(--thumb-size, 16px);
          width: var(--thumb-size, 16px);
          border-radius: 50%;
          background: #ffffff;
          border: none !important;
          box-shadow: 0 1.5px 5px rgba(0, 0, 0, 0.22), 0 0 1px rgba(0, 0, 0, 0.15);
          margin-top: var(--thumb-offset, -5px);
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .xm-range-slider::-webkit-slider-thumb:hover {
          transform: scale(1.15);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
        }
        .xm-range-slider::-webkit-slider-thumb:active {
          transform: scale(0.95);
        }
        .xm-range-slider::-moz-range-track {
          width: 100%;
          height: var(--track-height, 6px);
          border-radius: 9999px;
          border: none !important;
          background: var(--bg-hover, rgba(0,0,0,0.06));
        }
        .xm-range-slider::-moz-range-progress {
          height: var(--track-height, 6px);
          border-radius: 9999px;
          border: none !important;
          background: var(--brand, var(--product-brand, #07c160));
        }
        .xm-range-slider::-moz-range-thumb {
          height: var(--thumb-size, 16px);
          width: var(--thumb-size, 16px);
          border-radius: 50%;
          background: #ffffff;
          border: none !important;
          box-shadow: 0 1.5px 5px rgba(0, 0, 0, 0.22);
          cursor: pointer;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .xm-range-slider::-moz-range-thumb:hover {
          transform: scale(1.15);
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
        }
        .xm-range-slider:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .xm-range-slider:disabled::-webkit-slider-thumb {
          cursor: not-allowed;
          background: #e2e8f0;
          border: none !important;
          transform: none !important;
          box-shadow: none !important;
        }
        .xm-range-slider:disabled::-moz-range-thumb {
          cursor: not-allowed;
          background: #e2e8f0;
          border: none !important;
          transform: none !important;
          box-shadow: none !important;
        }
      `}</style>

      <div class="flex items-center gap-2 w-full min-w-0">
        <input
          ref={inputRef}
          type="range"
          min={min()}
          max={max()}
          step={step()}
          value={val()}
          disabled={props.disabled}
          class="xm-range-slider"
          style={{
            ...(props.color ? { '--brand': props.color } : {}),
            '--track-height': props.size === 'sm' ? '4px' : '6px',
            '--thumb-size': props.size === 'sm' ? '14px' : '16px',
            '--thumb-offset': props.size === 'sm' ? '-5px' : '-5px',
            '--progress': `calc(${pct()}% + ${(0.5 - pct() / 100) * (props.size === 'sm' ? 14 : 16)}px)`
          }}
          onInput={(e) => {
            const v = parseFloat((e.target as HTMLInputElement).value);
            if (!isNaN(v)) {
              props.onChange?.(v);
              props.onInput?.(v);
            }
          }}
          onChange={(e) => {
            const v = parseFloat((e.target as HTMLInputElement).value);
            if (!isNaN(v)) {
              props.onChange?.(v);
              props.onInput?.(v);
            }
          }}
        />
        <Show when={!props.hideValue}>
          <span class="font-mono bg-[var(--bg-hover,rgba(0,0,0,0.05))] px-2 py-0.5 rounded text-xs text-[var(--brand,var(--product-brand,#07c160))] font-bold min-w-[32px] text-center whitespace-nowrap flex-shrink-0 flex items-center justify-center">
            {props.valueFormat ? props.valueFormat(val()) : val()}
          </span>
        </Show>
      </div>
      <Show when={props.description}>
        <p class="text-xs text-[var(--text-muted,#9ca3af)] mt-1">{props.description}</p>
      </Show>
    </div>
  );
}
