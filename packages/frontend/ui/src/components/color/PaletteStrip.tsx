import { createMemo, For, Show } from 'solid-js';
import { copyToClipboard } from '../../utils/openExternalUrl';
import { toast } from '../Toast';
import { Tag } from '../Tag';
import {
  generatePalette,
  simulateColorBlindness,
  type ColorBlindnessMode,
  type PaletteAlgorithm,
  type PaletteShade,
} from './colorMath';

export interface PaletteStripProps {
  name?: string;
  primaryHex: string;
  algorithm?: PaletteAlgorithm;
  blindnessMode?: ColorBlindnessMode;
  shades?: PaletteShade[];
  showContrast?: boolean;
  compact?: boolean;
  onSelectShade?: (shade: PaletteShade) => void;
  class?: string;
}

export function PaletteStrip(props: PaletteStripProps) {
  const shades = createMemo(() => {
    if (props.shades && props.shades.length > 0) return props.shades;
    return generatePalette(props.primaryHex, props.algorithm ?? 'arco');
  });

  const displayHex = (hex: string) =>
    simulateColorBlindness(hex, props.blindnessMode ?? 'none');

  const handleCopy = async (shade: PaletteShade) => {
    await copyToClipboard(shade.hex);
    toast.success(`已复制色阶 ${shade.step}：${shade.hex}`);
    props.onSelectShade?.(shade);
  };

  return (
    <div class={['flex flex-col gap-2', props.class]}>
      <Show when={props.name}>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2">
            <span
              class="inline-block h-3 w-3 rounded-full border border-gray-200"
              style={{ 'background-color': displayHex(props.primaryHex) }}
            />
            <span class="text-xs font-semibold text-gray-800">{props.name}</span>
          </div>
          <Tag size="sm" variant="subtle">{props.primaryHex.toUpperCase()}</Tag>
        </div>
      </Show>

      <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-5 lg:grid-cols-10">
        <For keyed={false} each={shades()}>
          {(shade) => {
            const bg = () => displayHex(shade().hex);
            return (
              <div
                title={`色阶 ${shade().step} (${shade().hex}) · 点击复制`}
                onClick={() => void handleCopy(shade())}
                class={[
                  'group relative flex cursor-pointer flex-col justify-between overflow-hidden rounded-lg border transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm',
                  props.compact ? 'h-14 p-1.5' : 'h-20 p-2',
                  shade().isPrimary ? 'border-gray-900 ring-1 ring-inset ring-white' : 'border-[rgba(0,0,0,0.06)]',
                ]}
                style={{ 'background-color': bg(), color: shade().recommendedText }}
              >
                <div class="flex items-center justify-between text-[10px] font-semibold opacity-90">
                  <span>{shade().step}</span>
                  <Show when={shade().isPrimary}>
                    <span class="rounded bg-[rgba(0,0,0,0.2)] px-1 py-0.2 text-[9px]">主色</span>
                  </Show>
                </div>

                <div class="flex flex-col gap-0.5">
                  <span class="font-mono text-[11px] font-medium tracking-tight">
                    {shade().hex}
                  </span>
                  <Show when={props.showContrast !== false && !props.compact}>
                    <span class="text-[9px] opacity-80">
                      {shade().contrastOnWhite.toFixed(1)}:1
                    </span>
                  </Show>
                </div>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
}
