import { createMemo, createSignal, For } from 'solid-js';
import { Button } from '../Button';
import { IconButton } from '../IconButton';
import { Input } from '../Input';
import { RangeSlider } from '../RangeSlider';
import { SegmentedControl } from '../SegmentedControl';
import { Popover } from '../Popover';
import { ProColorPicker } from './ColorPicker';
import { copyToClipboard } from '../../utils/openExternalUrl';
import { toast } from '../Toast';
import { hsvToRgb, normalizeHex, rgbToHex } from './colorMath';

export interface GradientStop {
  color: string;
  position: number;
}

export type GradientType = 'linear' | 'radial' | 'conic';

export interface GradientBuilderProps {
  stops?: GradientStop[];
  angle?: number;
  type?: GradientType;
  onChange?: (css: string, stops: GradientStop[]) => void;
  class?: string;
}

export function GradientBuilder(props: GradientBuilderProps) {
  const [gType, setGType] = createSignal<GradientType>(props.type ?? 'linear');
  const [angle, setAngle] = createSignal(props.angle ?? 135);
  const [stops, setStops] = createSignal<GradientStop[]>(
    props.stops ?? [
      { color: '#4F46E5', position: 0 },
      { color: '#06B6D4', position: 100 },
    ],
  );

  const cssValue = createMemo(() => {
    const sorted = [...stops()].sort((a, b) => a.position - b.position);
    const list = sorted.map((s) => `${s.color} ${s.position}%`).join(', ');
    if (gType() === 'radial') return `radial-gradient(circle, ${list})`;
    if (gType() === 'conic') return `conic-gradient(from ${angle()}deg, ${list})`;
    return `linear-gradient(${angle()}deg, ${list})`;
  });

  const emitChange = (nextStops: GradientStop[]) => {
    setStops(nextStops);
    props.onChange?.(cssValue(), nextStops);
  };

  const randomStopColor = () => {
    const h = Math.floor(Math.random() * 360);
    const s = 72 + Math.floor(Math.random() * 23);
    const v = 78 + Math.floor(Math.random() * 18);
    return rgbToHex(hsvToRgb({ h, s, v }));
  };

  const addStop = () => {
    if (stops().length >= 6) {
      toast.info('最多支持 6 个渐变色标');
      return;
    }
    const position = Math.min(88, Math.max(12, Math.round(20 + Math.random() * 60)));
    emitChange([...stops(), { color: randomStopColor(), position }]);
  };

  const removeStop = (index: number) => {
    if (stops().length <= 2) return;
    emitChange(stops().filter((_, i) => i !== index));
  };

  const updateStop = (index: number, patch: Partial<GradientStop>) => {
    emitChange(stops().map((s, i) => (i === index ? { ...s, ...patch } : s)));
  };

  return (
    <div class={['flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4', props.class]}>
      {/* 预览条 */}
      <div
        class="h-28 w-full rounded-lg border border-gray-200 shadow-inner transition-all"
        style={{ background: cssValue() }}
      />

      {/* 类型与角度 */}
      <div class="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          size="sm"
          dense
          value={gType()}
          onChange={(v) => setGType(v as GradientType)}
          options={[
            { label: '线性渐变', value: 'linear' },
            { label: '径向渐变', value: 'radial' },
            { label: '锥形渐变', value: 'conic' },
          ]}
        />
        <div class="flex items-center gap-2 text-xs text-gray-600">
          <span>角度 {angle()}°</span>
          <div class="w-28">
            <RangeSlider min={0} max={360} value={angle()} onChange={(v) => setAngle(Number(v))} />
          </div>
        </div>
      </div>

      {/* 色标列表 */}
      <div class="flex flex-col gap-2">
        <For keyed={false} each={stops()}>
          {(stop, idx) => (
            <div class="grid grid-cols-12 items-center gap-2">
              <div class="col-span-1 flex items-center">
                <Popover
                  trigger="click"
                  placement="bottom"
                  showArrow={true}
                  noPadding={true}
                  content={
                    <ProColorPicker
                      value={stop().color}
                      presets={stops().map((s) => s.color)}
                      onChange={(hex) => updateStop(idx, { color: hex })}
                      class="w-[260px] border-0 shadow-none"
                    />
                  }
                >
                  <div
                    role="button"
                    tabIndex={0}
                    title="点击更换色标颜色"
                    class="h-7 w-7 rounded-md border border-gray-200 cursor-pointer transition hover:border-[var(--brand)] shrink-0"
                    style={{ 'background-color': stop().color }}
                  />
                </Popover>
              </div>
              <div class="col-span-5">
                <Input
                  size="sm"
                  value={stop().color}
                  onInput={(e) => {
                    const norm = normalizeHex(e.currentTarget.value);
                    if (norm) updateStop(idx, { color: norm });
                  }}
                  clearable={false}
                  pasteable={false}
                />
              </div>
              <div class="col-span-4">
                <RangeSlider
                  min={0}
                  max={100}
                  value={stop().position}
                  onChange={(v) => updateStop(idx, { position: Number(v) })}
                />
              </div>
              <div class="col-span-2 flex items-center justify-end gap-1 text-[11px] text-gray-500">
                <span>{stop().position}%</span>
                <IconButton
                  size="sm"
                  variant="ghost"
                  icon="i-carbon-trash-can"
                  disabled={stops().length <= 2}
                  onClick={() => removeStop(idx)}
                />
              </div>
            </div>
          )}
        </For>
      </div>

      {/* 底部导出与新增 */}
      <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <Button size="sm" variant="outline" onClick={addStop}>
          <span class="i-carbon-add mr-1 text-xs" />
          添加色标
        </Button>
        <Button
          size="sm"
          variant="primary"
          onClick={async () => {
            await copyToClipboard(`background: ${cssValue()};`);
            toast.success('已复制渐变 CSS');
          }}
        >
          <span class="i-carbon-copy mr-1 text-xs" />
          复制 CSS
        </Button>
      </div>
    </div>
  );
}
