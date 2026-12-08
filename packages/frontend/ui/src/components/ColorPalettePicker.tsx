/**
 * ColorPalettePicker.tsx — 全生态统一 3D 材质、徽章底色与流光粒子多态选色公共组件
 *
 * 规范与设计语言：
 * 1. 外层圆形微晶磨砂圈与渐变发光选中态，内部同心纯色小圆点；
 * 2. 支持可选「动态封面贴图」首项（自适应微缩图像或渐变兜底）；
 * 3. 内置 22 款潮流高饱和大师色谱与经典机身材质质感色（钛金/瓷白/黑曜/星空等）；
 * 4. 支持扩展自定义调色板拾色器（allowCustom，默认开启），支持任意 HEX 输入；
 * 5. 零业务强耦合，纯通用原子零件，遵循 SolidJS 2.0 规范与 300 行死锁红线。
 */
import { createSignal, createMemo, For, Show, type Component } from '../utils/solidCompat';

export interface ColorPaletteItem {
  label: string;
  value: string;
  isCoverTexture?: boolean;
}

export interface ColorPalettePickerProps {
  value: string;
  onChange: (value: string, colorHex?: string) => void;
  showCoverTexture?: boolean;
  coverUrl?: string;
  coverColors?: string[];
  palettes?: ColorPaletteItem[];
  allowCustom?: boolean;
  class?: string;
}

export const DEFAULT_COLOR_PRESETS: Array<{ label: string; value: string }> = [
  // 核心潮流鲜艳色谱（高饱和、夺目惊艳、科技潮流）
  { label: '赛博霓虹', value: '#06b6d4' },
  { label: '电光魅紫', value: '#8b5cf6' },
  { label: '极客鲜蓝', value: '#2563eb' },
  { label: '梦幻罗兰', value: '#a855f7' },
  { label: '樱花纯粉', value: '#ec4899' },
  { label: '热烈珊瑚', value: '#f43f5e' },
  { label: '炽热赤焰', value: '#ef4444' },
  { label: '活力落日', value: '#f97316' },
  { label: '柠萌耀黄', value: '#eab308' },
  { label: '极光琥珀', value: '#f59e0b' },
  { label: '电光薄荷', value: '#00e676' },
  { label: '翡翠翠绿', value: '#10b981' },
  { label: '晴空蔚蓝', value: '#0284c7' },
  { label: '深海孔雀', value: '#0f766e' },
  // 经典机身材质与高级质感色（纯净瓷白、高级黑金钛银等）
  { label: '纯净瓷白', value: '#ffffff' },
  { label: '深空曜黑', value: '#18181b' },
  { label: '冰晶银白', value: '#e2e8f0' },
  { label: '沙漠金钛', value: '#cbbbb0' },
  { label: '原色钛金', value: '#94918b' },
  { label: '苍岭钛灰', value: '#595b61' },
  { label: '午夜星空', value: '#1e3a8a' },
  { label: '波尔多红', value: '#881337' },
];

export const ColorPalettePicker: Component<ColorPalettePickerProps> = (props) => {
  let customInputRef: HTMLInputElement | undefined;
  const [customHex, setCustomHex] = createSignal<string>(props.value || '#38bdf8');

  const items = createMemo<ColorPaletteItem[]>(() => {
    if (props.palettes && props.palettes.length > 0) {
      return props.palettes;
    }

    const list: ColorPaletteItem[] = [];

    // 1. 首项：动态封面贴图（若开启）
    if (props.showCoverTexture) {
      list.push({ label: '动态封面贴图', value: 'cover', isCoverTexture: true });
    }

    // 2. 动态辅色提取
    const cols = props.coverColors || [];
    if (cols.length > 0) list.push({ label: '自适应主色', value: cols[0] });
    if (cols.length > 1) list.push({ label: '自适应辅色', value: cols[1] });
    if (cols.length > 2) list.push({ label: '自适应微光', value: cols[2] });

    // 3. 经典与潮流大师色谱全量补充
    for (const preset of DEFAULT_COLOR_PRESETS) {
      if (!list.some((it) => it.value.toLowerCase() === preset.value.toLowerCase())) {
        list.push(preset);
      }
    }

    return list;
  });

  const isValueInPreset = createMemo(() => {
    const cur = (props.value || '').toLowerCase();
    return items().some((it) => it.value.toLowerCase() === cur || (it.isCoverTexture && (cur === 'cover' || cur === 'dynamic-cover')));
  });

  const handleClick = (palette: ColorPaletteItem) => {
    let resolvedHex = palette.value;
    if (palette.isCoverTexture || palette.value === 'cover') {
      resolvedHex = (props.coverColors && props.coverColors[0]) || '#8e8d8a';
    }
    props.onChange(palette.value, resolvedHex);
  };

  const handleCustomInput = (e: Event) => {
    const hex = (e.currentTarget as HTMLInputElement).value;
    setCustomHex(hex);
    props.onChange(hex, hex);
  };

  return (
    <div class={`flex items-center gap-2 overflow-x-auto scrollbar-none py-1.5 px-1 max-w-full ${props.class || ''}`}>
      <For keyed={false} each={items()}>
        {(palette) => {
          const isSelected = () => {
            const cur = (props.value || '').toLowerCase();
            const target = palette().value.toLowerCase();
            if (cur === target) return true;
            if ((palette().isCoverTexture || target === 'cover') && (cur === 'cover' || cur === 'dynamic-cover')) {
              return true;
            }
            return false;
          };

          const activeColor = () => {
            if (palette().isCoverTexture || palette().value === 'cover') {
              return (props.coverColors && props.coverColors[0]) || 'var(--brand-primary, #f43f5e)';
            }
            return palette().value;
          };

          return (
            <button
              type="button"
              onClick={() => handleClick(palette())}
              title={palette().label}
              aria-label={palette().label}
              style={
                isSelected()
                  ? {
                      'border-color': activeColor(),
                      'box-shadow': `0 0 10px ${activeColor()}66`,
                    }
                  : undefined
              }
              class={`w-7.5 h-7.5 rounded-full border flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0 ${
                isSelected()
                  ? 'ring-2 ring-[var(--brand,#1296DB)] ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-110 shadow-md font-bold'
                  : 'border-[var(--border-subtle,rgba(0,0,0,0.12))] dark:border-[rgba(255,255,255,0.15)] bg-[var(--bg-subtle,rgba(0,0,0,0.03))] dark:bg-[rgba(255,255,255,0.06)] hover:scale-105 hover:border-[var(--brand,#1296DB)]'
              }`}
            >
              <Show
                when={palette().isCoverTexture || palette().value === 'cover'}
                fallback={
                  <span
                    class="w-4 h-4 rounded-full shadow-xs shrink-0 pointer-events-none"
                    style={{ 'background-color': palette().value }}
                  />
                }
              >
                <Show
                  when={props.coverUrl}
                  fallback={
                    <span class="w-4 h-4 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 flex items-center justify-center shadow-xs pointer-events-none">
                      <span class="i-carbon-image text-[9px] text-white" />
                    </span>
                  }
                >
                  <img
                    src={props.coverUrl!}
                    alt="封面贴图"
                    class="w-4.5 h-4.5 rounded-full object-cover border border-[rgba(255,255,255,0.3)] shadow-xs pointer-events-none"
                  />
                </Show>
              </Show>
            </button>
          );
        }}
      </For>

      {/* 自定义拾色入口 */}
      <Show when={props.allowCustom !== false}>
        <div class="relative flex items-center justify-center shrink-0">
          <input
            ref={customInputRef}
            type="color"
            value={customHex()}
            onInput={handleCustomInput}
            class="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
            tabIndex={-1}
          />
          <button
            type="button"
            onClick={() => customInputRef?.click()}
            title={!isValueInPreset() ? `自定义色: ${props.value || customHex()}` : '自定义调色板'}
            aria-label="自定义拾色"
            style={
              !isValueInPreset()
                ? {
                    'background-color': props.value || customHex(),
                    'box-shadow': `0 0 10px ${(props.value || customHex())}66`,
                  }
                : {
                    background: 'conic-gradient(from 0deg, #ff0000, #ff8000, #ffff00, #00ff00, #00ffff, #0000ff, #8000ff, #ff0080, #ff0000)',
                  }
            }
            class={`w-7.5 h-7.5 rounded-full border flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0 ${
              !isValueInPreset()
                ? 'ring-2 ring-[var(--brand,#1296DB)] ring-offset-2 ring-offset-white dark:ring-offset-slate-900 scale-110 shadow-md font-bold border-white'
                : 'border-[var(--border-subtle,rgba(0,0,0,0.15))] dark:border-[rgba(255,255,255,0.2)] hover:scale-105'
            }`}
          >
            <Show when={isValueInPreset()}>
              <span class="i-carbon-add text-[11px] text-white drop-shadow-md font-bold pointer-events-none" />
            </Show>
            <Show when={!isValueInPreset()}>
              <span class="w-1.5 h-1.5 rounded-full bg-white shadow-xs pointer-events-none" />
            </Show>
          </button>
        </div>
      </Show>
    </div>
  );
};
