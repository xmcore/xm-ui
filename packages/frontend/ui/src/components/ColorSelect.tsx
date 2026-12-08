/**
 * ColorSelect — 颜色下拉选择器（带选项色块 + 后缀色盘插槽 + 带三角悬浮调色板）
 *
 * 100% 复用 @xmcore/ui 既有零件组装：
 * - Select（选项前缀色块 + suffix 后缀插槽）
 * - Popover（showArrow={true} 带小三角全局悬浮弹窗）
 * - ColorPalettePicker（22 款预设大师色谱 + 自定义拾色器）
 */
import { createSignal, createMemo, type JSX } from '../utils/solidCompat';
import { Select, type SelectOption } from './Select';
import { Popover } from './Popover';
import { ColorPalettePicker, DEFAULT_COLOR_PRESETS } from './ColorPalettePicker';

export interface ColorSelectOption {
  label?: string;
  value: string;
}

export interface ColorSelectProps {
  value?: string;
  onChange?: (color: string) => void;
  options?: Array<string | ColorSelectOption>;
  placeholder?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  disabled?: boolean;
  searchable?: boolean;
  clearable?: boolean;
  allowCustom?: boolean;
  class?: string;
  style?: JSX.CSSProperties;
}

function renderColorSwatch(hex: string) {
  return (
    <span
      class="inline-block w-3.5 h-3.5 rounded-[4px] border border-[rgba(0,0,0,0.14)] shrink-0 shadow-2xs"
      style={{ 'background-color': hex }}
    />
  );
}

export function ColorSelect(props: ColorSelectProps) {
  const [paletteOpen, setPaletteOpen] = createSignal(false);
  const currentHex = () => (props.value || '').trim() || '#2563eb';

  const selectOptions = createMemo<SelectOption[]>(() => {
    const raw = props.options && props.options.length > 0
      ? props.options
      : DEFAULT_COLOR_PRESETS.slice(0, 8).map((p) => ({ label: p.value, value: p.value }));

    const list: SelectOption[] = raw.map((item) => {
      const val = typeof item === 'string' ? item : item.value;
      const lbl = typeof item === 'string' ? item : (item.label || item.value);
      return {
        value: val,
        label: lbl,
        icon: () => renderColorSwatch(val),
      };
    });

    const cur = (props.value || '').trim();
    if (cur && !list.some((o) => o.value.toLowerCase() === cur.toLowerCase())) {
      list.unshift({
        value: cur,
        label: cur,
        icon: () => renderColorSwatch(cur),
      });
    }
    return list;
  });

  const handlePaletteSelect = (_val: string, hex?: string) => {
    const picked = (hex || _val || '').trim();
    if (!picked) return;
    props.onChange?.(picked);
    setPaletteOpen(false);
  };

  return (
    <Select
      size={props.size ?? 'sm'}
      value={props.value}
      options={selectOptions()}
      onChange={(v) => props.onChange?.(v)}
      placeholder={props.placeholder ?? '选择颜色...'}
      disabled={props.disabled}
      searchable={props.searchable ?? true}
      clearable={props.clearable}
      class={props.class}
      style={props.style}
      suffix={
        <Popover
          trigger="click"
          placement="bottom-end"
          showArrow={true}
          open={paletteOpen()}
          onOpenChange={setPaletteOpen}
          maxWidth="280px"
          content={
            <div class="w-[244px] p-1" onMouseDown={(e) => e.stopPropagation()}>
              <div class="text-[11px] font-semibold text-gray-700 mb-2 flex items-center justify-between">
                <span>选择颜色</span>
                <span class="font-mono text-[10px] text-gray-400">{currentHex()}</span>
              </div>
              <ColorPalettePicker
                value={currentHex()}
                onChange={handlePaletteSelect}
                allowCustom={props.allowCustom ?? true}
              />
            </div>
          }
        >
          <span
            role="button"
            tabindex={props.disabled ? -1 : 0}
            title="打开颜色色盘"
            onClick={(e) => { if (props.disabled) return; e.stopPropagation(); }}
            class={`inline-flex items-center justify-center w-5 h-5 rounded border border-gray-200 bg-white hover:border-[var(--brand)] transition-colors p-0.5 shrink-0 ${props.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <span
              class="w-full h-full rounded-[3px] border border-[rgba(0,0,0,0.08)]"
              style={{ 'background-color': currentHex() }}
            />
          </span>
        </Popover>
      }
    />
  );
}
