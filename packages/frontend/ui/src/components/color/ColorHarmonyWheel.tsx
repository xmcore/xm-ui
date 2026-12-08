import { createEffect, createMemo, createSignal, For } from 'solid-js';
import { SegmentedControl } from '../SegmentedControl';
import { IconButton } from '../IconButton';
import { Popover } from '../Popover';
import { ProColorPicker } from './ColorPicker';
import { copyToClipboard } from '../../utils/openExternalUrl';
import { toast } from '../Toast';
import { generateHarmonyColors, hexToRgb, hsvToRgb, rgbToHex, rgbToHsv, type HarmonyRule } from './colorMath';

export interface ColorHarmonyWheelProps {
  baseHex: string;
  rule?: HarmonyRule;
  onBaseHexChange?: (hex: string) => void;
  onRuleChange?: (rule: HarmonyRule) => void;
  onSelectColor?: (hex: string) => void;
  class?: string;
}

const RULE_OFFSETS: Record<HarmonyRule, number[]> = {
  complementary: [0, 180],
  analogous: [0, 30, -30],
  triadic: [0, 120, 240],
  tetradic: [0, 90, 180, 270],
  split: [0, 150, 210],
};

const RULE_OPTIONS = [
  { label: '互补', value: 'complementary' },
  { label: '邻近', value: 'analogous' },
  { label: '三等分', value: 'triadic' },
  { label: '四等分', value: 'tetradic' },
  { label: '分裂互补', value: 'split' },
];

export function ColorHarmonyWheel(props: ColorHarmonyWheelProps) {
  const [innerRule, setInnerRule] = createSignal<HarmonyRule>('triadic');
  const [innerBaseHex, setInnerBaseHex] = createSignal(props.baseHex || '#4F46E5');
  const activeRule = () => props.rule ?? innerRule();
  const activeBaseHex = () => (props.onBaseHexChange ? props.baseHex : innerBaseHex());

  createEffect(
    () => props.baseHex,
    (next) => {
      if (next) setInnerBaseHex(next);
    },
  );

  const updateColorAt = (index: number, pickedHex: string) => {
    const offsets = RULE_OFFSETS[activeRule()] ?? [0];
    const offset = offsets[index] ?? 0;
    let nextBase = pickedHex;
    if (offset !== 0) {
      const hsv = rgbToHsv(hexToRgb(pickedHex));
      nextBase = rgbToHex(hsvToRgb({ ...hsv, h: (hsv.h - offset + 360) % 360 }));
    }
    setInnerBaseHex(nextBase);
    props.onBaseHexChange?.(nextBase);
    props.onSelectColor?.(pickedHex);
  };

  const colors = createMemo(() => generateHarmonyColors(activeBaseHex(), activeRule()));

  const dots = createMemo(() =>
    colors().map((hex) => {
      const hsv = rgbToHsv(hexToRgb(hex));
      const rad = ((hsv.h - 90) * Math.PI) / 180;
      const r = 24 + (hsv.s / 100) * 52;
      return {
        hex,
        cx: 90 + r * Math.cos(rad),
        cy: 90 + r * Math.sin(rad),
      };
    }),
  );

  return (
    <div class={['flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4', props.class]}>
      <SegmentedControl
        size="sm"
        dense
        value={activeRule()}
        onChange={(v) => {
          const r = v as HarmonyRule;
          setInnerRule(r);
          props.onRuleChange?.(r);
        }}
        options={RULE_OPTIONS}
      />

      <div class="flex flex-col items-center gap-4 sm:flex-row">
        {/* SVG 色轮 */}
        <svg viewBox="0 0 180 180" class="h-44 w-44 shrink-0">
          <defs>
            <radialGradient id="xm-wheel-fade" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stop-color="#ffffff" stop-opacity="0.95" />
              <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
            </radialGradient>
          </defs>
          <circle cx="90" cy="90" r="80" fill="none" stroke="#e5e7eb" stroke-width="1" />
          <circle
            cx="90"
            cy="90"
            r="78"
            style={{
              background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)',
            }}
            fill="none"
            stroke="url(#xm-wheel-fade)"
            stroke-width="0"
          />
          {/* 12 扇区色环 */}
          <For keyed={false} each={Array.from({ length: 12 }, (_, idx) => idx * 30)}>
            {(deg) => (
              <line
                x1="90"
                y1="90"
                x2={90 + 76 * Math.cos(((deg() - 90) * Math.PI) / 180)}
                y2={90 + 76 * Math.sin(((deg() - 90) * Math.PI) / 180)}
                stroke={`hsl(${deg()}, 85%, 55%)`}
                stroke-width="16"
                stroke-opacity="0.22"
              />
            )}
          </For>
          {/* 配色连线 */}
          <For keyed={false} each={dots()}>
            {(dot) => (
              <line x1="90" y1="90" x2={dot().cx} y2={dot().cy} stroke="#374151" stroke-width="1.5" stroke-dasharray="3 2" />
            )}
          </For>
          <For keyed={false} each={dots()}>
            {(dot) => (
              <circle
                cx={dot().cx}
                cy={dot().cy}
                r="8"
                fill={dot().hex}
                stroke="#ffffff"
                stroke-width="2.5"
                class="cursor-pointer"
                onClick={() => props.onSelectColor?.(dot().hex)}
              />
            )}
          </For>
        </svg>

        {/* 派生色卡（点击弹出带箭头悬浮拾色器更换颜色，右侧图标一键复制） */}
        <div class="grid w-full grid-cols-2 gap-2">
          <For keyed={false} each={colors()}>
            {(hex, index) => (
              <Popover
                trigger="click"
                placement="bottom"
                showArrow={true}
                noPadding={true}
                content={
                  <ProColorPicker
                    value={hex()}
                    presets={colors()}
                    onChange={(nextHex) => updateColorAt(index, nextHex)}
                    class="w-[260px] border-0 shadow-none"
                  />
                }
              >
                <div class="flex cursor-pointer items-center justify-between gap-1.5 rounded-lg border border-gray-200 p-2 transition hover:border-[var(--brand)]">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="h-6 w-6 shrink-0 rounded-md border border-[rgba(0,0,0,0.1)]" style={{ 'background-color': hex() }} />
                    <span class="font-mono text-xs font-medium text-gray-800 truncate">{hex()}</span>
                  </div>
                  <IconButton
                    icon="i-carbon-copy"
                    size="sm"
                    variant="ghost"
                    title={`复制 ${hex()}`}
                    onClick={async (e: MouseEvent) => {
                      e.stopPropagation();
                      await copyToClipboard(hex());
                      toast.success(`已复制配色 ${hex()}`);
                    }}
                    class="shrink-0"
                  />
                </div>
              </Popover>
            )}
          </For>
        </div>
      </div>
    </div>
  );
}
