import { createEffect, createMemo, createSignal, For, Show } from 'solid-js';
import { Input } from '../Input';
import { SegmentedControl } from '../SegmentedControl';
import { RangeSlider } from '../RangeSlider';
import {
  hexToRgb, hsvToRgb, normalizeHex, rgbToHex, rgbToHsl, rgbToHsv, rgbToOklch,
} from './colorMath';

export interface ProColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  presets?: string[];
  showAlpha?: boolean;
  alpha?: number;
  onAlphaChange?: (alpha: number) => void;
  class?: string;
}

const DEFAULT_PRESETS = [
  '#4F46E5', '#2563EB', '#0EA5E9', '#10B981',
  '#F59E0B', '#EA580C', '#EF4444', '#8B5CF6',
  '#EC4899', '#111827',
];

export function ProColorPicker(props: ProColorPickerProps) {
  const initialHsv = rgbToHsv(hexToRgb(props.value));
  const [hsv, setHsv] = createSignal(initialHsv);
  const [format, setFormat] = createSignal<'hex' | 'rgb' | 'hsl' | 'oklch'>('hex');
  const [hexDraft, setHexDraft] = createSignal(normalizeHex(props.value) ?? '#4F46E5');
  let svBoardRef: HTMLDivElement | undefined;

  createEffect(
    () => normalizeHex(props.value),
    (next) => {
      if (!next) return;
      const cur = rgbToHex(hsvToRgb(hsv()));
      if (next !== cur) {
        setHsv(rgbToHsv(hexToRgb(next)));
      }
      setHexDraft(next);
    },
  );

  const currentHex = createMemo(() => rgbToHex(hsvToRgb(hsv())));
  const hueColor = createMemo(() => rgbToHex(hsvToRgb({ h: hsv().h, s: 100, v: 100 })));

  const formattedValue = createMemo(() => {
    const hex = currentHex();
    const rgb = hexToRgb(hex);
    if (format() === 'rgb') return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    if (format() === 'hsl') {
      const hsl = rgbToHsl(rgb);
      return `hsl(${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%)`;
    }
    if (format() === 'oklch') {
      const ok = rgbToOklch(rgb);
      return `oklch(${(ok.l * 100).toFixed(1)}% ${ok.c.toFixed(3)} ${Math.round(ok.h)})`;
    }
    return hex;
  });

  const commitHsv = (next: { h: number; s: number; v: number }) => {
    setHsv(next);
    const hex = rgbToHex(hsvToRgb(next));
    setHexDraft(hex);
    props.onChange(hex);
  };

  const handleSvPointer = (e: PointerEvent) => {
    if (!svBoardRef) return;
    const rect = svBoardRef.getBoundingClientRect();
    const s = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const v = Math.min(100, Math.max(0, (1 - (e.clientY - rect.top) / rect.height) * 100));
    commitHsv({ ...hsv(), s, v });
  };

  const onBoardPointerDown = (e: PointerEvent) => {
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    handleSvPointer(e);
  };

  const presets = () => props.presets ?? DEFAULT_PRESETS;

  return (
    <div class={['flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3', props.class]}>
      {/* 2D SV 饱和度/明度面板 */}
      <div
        ref={svBoardRef}
        onPointerDown={onBoardPointerDown}
        onPointerMove={(e) => { if (e.buttons === 1) handleSvPointer(e); }}
        class="relative h-40 w-full cursor-crosshair select-none overflow-hidden rounded-lg border border-gray-200"
        style={{ 'background-color': hueColor() }}
      >
        <div class="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
        <div class="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
        <div
          class="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
          style={{
            left: `${hsv().s}%`,
            top: `${100 - hsv().v}%`,
            'background-color': currentHex(),
          }}
        />
      </div>

      {/* 色相与预览色块 */}
      <div class="flex items-center gap-2.5">
        <div
          class="h-8 w-8 shrink-0 rounded-lg border border-gray-200 shadow-inner"
          style={{ 'background-color': currentHex() }}
        />
        <div class="flex flex-1 flex-col gap-1.5">
          <div
            class="relative h-3 w-full cursor-pointer rounded-full border border-gray-200"
            style={{
              background: 'linear-gradient(to right, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)',
            }}
            onPointerDown={(e) => {
              e.preventDefault();
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              const rect = e.currentTarget.getBoundingClientRect();
              const h = Math.min(360, Math.max(0, ((e.clientX - rect.left) / rect.width) * 360));
              commitHsv({ ...hsv(), h });
            }}
            onPointerMove={(e) => {
              if (e.buttons !== 1) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const h = Math.min(360, Math.max(0, ((e.clientX - rect.left) / rect.width) * 360));
              commitHsv({ ...hsv(), h });
            }}
          >
            <div
              class="pointer-events-none absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-white shadow"
              style={{ left: `${(hsv().h / 360) * 100}%`, 'background-color': hueColor() }}
            />
          </div>
          <Show when={props.showAlpha}>
            <RangeSlider
              min={0}
              max={100}
              value={Math.round((props.alpha ?? 1) * 100)}
              onChange={(val) => props.onAlphaChange?.(Number(val) / 100)}
            />
          </Show>
        </div>
      </div>

      {/* 格式切换与输入 */}
      <div class="flex flex-col gap-2">
        <SegmentedControl
          size="sm"
          dense
          value={format()}
          onChange={(v) => setFormat(v as 'hex' | 'rgb' | 'hsl' | 'oklch')}
          options={[
            { label: 'HEX', value: 'hex' },
            { label: 'RGB', value: 'rgb' },
            { label: 'HSL', value: 'hsl' },
            { label: 'OKLCH', value: 'oklch' },
          ]}
        />
        <Show
          when={format() === 'hex'}
          fallback={
            <Input
              size="sm"
              value={formattedValue()}
              readonly
              copyable
              clearable={false}
              pasteable={false}
            />
          }
        >
          <Input
            size="sm"
            value={hexDraft()}
            onInput={(e) => {
              const raw = e.currentTarget.value;
              setHexDraft(raw);
              const norm = normalizeHex(raw);
              if (norm) props.onChange(norm);
            }}
            copyable
            clearable={false}
            placeholder="#4F46E5"
          />
        </Show>
      </div>

      {/* 预设色点 */}
      <div class="flex flex-wrap items-center gap-1.5 pt-1">
        <For keyed={false} each={presets()}>
          {(color) => (
            <div
              title={color()}
              onClick={() => props.onChange(color())}
              class={[
                'h-5 w-5 cursor-pointer rounded-md border transition-transform hover:scale-110',
                currentHex() === normalizeHex(color()) ? 'border-gray-900 ring-1 ring-inset ring-white' : 'border-gray-200',
              ]}
              style={{ 'background-color': color() }}
            />
          )}
        </For>
      </div>
    </div>
  );
}
