import { Component, For } from 'solid-js';
import type { FillStyle } from './WhiteboardTypes';

export interface WhiteboardPropertyBarProps {
  strokeColor: string;
  onStrokeColorChange: (color: string) => void;
  fillColor: string;
  onFillColorChange: (color: string) => void;
  fillStyle: FillStyle;
  onFillStyleChange: (style: FillStyle) => void;
  strokeWidth: number;
  onStrokeWidthChange: (w: number) => void;
  roughness: number;
  onRoughnessChange: (r: number) => void;
  opacity: number;
  onOpacityChange: (op: number) => void;
  class?: string;
}

const STROKE_COLORS = [
  '#1e293b', // 炭黑
  '#ef4444', // 珊瑚红
  '#10b981', // 翡翠绿
  '#3b82f6', // 普鲁士蓝
  '#f59e0b', // 琥珀黄
  '#8b5cf6', // 晶紫
  '#ec4899', // 玫红
];

const FILL_COLORS = [
  'transparent',
  '#fee2e2',
  '#d1fae5',
  '#dbeafe',
  '#fef3c7',
  '#ede9fe',
  '#fce7f3',
];

export const WhiteboardPropertyBar: Component<WhiteboardPropertyBarProps> = (props) => {
  return (
    <div
      class={[
        'flex flex-col gap-3 p-3 rounded-2xl shadow-xl border border-[var(--border-subtle,#e5e7eb)] bg-[rgba(255,255,255,0.95)] backdrop-blur-sm z-30 select-none text-xs w-56',
        props.class,
      ]}
    >
      {/* 描边颜色 */}
      <div class="flex flex-col gap-1.5">
        <span class="text-gray-500 font-medium">线条色彩</span>
        <div class="flex items-center gap-1.5 flex-wrap">
          <For keyed={false} each={STROKE_COLORS}>
            {(c) => (
              <div
                class="w-5 h-5 rounded-full cursor-pointer transition-transform hover:scale-110 flex items-center justify-center border"
                style={{
                  'background-color': c,
                  'border-color': props.strokeColor === c ? 'var(--brand)' : 'transparent',
                  'box-shadow': props.strokeColor === c ? '0 0 0 2px var(--brand)' : 'none',
                }}
                onClick={() => props.onStrokeColorChange(c)}
              />
            )}
          </For>
        </div>
      </div>

      {/* 填充色彩 */}
      <div class="flex flex-col gap-1.5">
        <span class="text-gray-500 font-medium">区域填充</span>
        <div class="flex items-center gap-1.5 flex-wrap">
          <For keyed={false} each={FILL_COLORS}>
            {(c) => (
              <div
                class="w-5 h-5 rounded-md cursor-pointer transition-transform hover:scale-110 flex items-center justify-center border border-gray-300 relative overflow-hidden"
                style={{
                  'background-color': c() === 'transparent' ? '#ffffff' : c,
                  'border-color': props.fillColor === c ? 'var(--brand)' : '#e5e7eb',
                  'box-shadow': props.fillColor === c ? '0 0 0 2px var(--brand)' : 'none',
                }}
                onClick={() => {
                  props.onFillColorChange(c);
                  if (c() !== 'transparent' && props.fillStyle === 'none') {
                    props.onFillStyleChange('solid');
                  }
                }}
              >
                {c() === 'transparent' && (
                  <div class="w-full h-[1px] bg-red-400 rotate-45" />
                )}
              </div>
            )}
          </For>
        </div>
      </div>

      {/* 手绘粗糙度 */}
      <div class="flex flex-col gap-1.5">
        <span class="text-gray-500 font-medium">手绘粗糙度 (Roughness)</span>
        <div class="grid grid-cols-3 gap-1 bg-gray-100 p-0.5 rounded-lg text-center font-medium">
          <div
            class={[
              'py-1 rounded cursor-pointer transition-all',
              props.roughness === 0 ? 'bg-white shadow-xs text-[var(--brand)] font-bold' : 'text-gray-600 hover:text-gray-900',
            ]}
            onClick={() => props.onRoughnessChange(0)}
          >
            平滑
          </div>
          <div
            class={[
              'py-1 rounded cursor-pointer transition-all',
              props.roughness === 1 ? 'bg-white shadow-xs text-[var(--brand)] font-bold' : 'text-gray-600 hover:text-gray-900',
            ]}
            onClick={() => props.onRoughnessChange(1)}
          >
            自然
          </div>
          <div
            class={[
              'py-1 rounded cursor-pointer transition-all',
              props.roughness === 2 ? 'bg-white shadow-xs text-[var(--brand)] font-bold' : 'text-gray-600 hover:text-gray-900',
            ]}
            onClick={() => props.onRoughnessChange(2)}
          >
            狂草
          </div>
        </div>
      </div>

      {/* 线条粗细 */}
      <div class="flex flex-col gap-1.5">
        <span class="text-gray-500 font-medium">笔触粗细</span>
        <div class="grid grid-cols-3 gap-1 bg-gray-100 p-0.5 rounded-lg text-center font-medium">
          <div
            class={[
              'py-1 rounded cursor-pointer transition-all flex items-center justify-center',
              props.strokeWidth === 1 ? 'bg-white shadow-xs text-[var(--brand)] font-bold' : 'text-gray-600',
            ]}
            onClick={() => props.onStrokeWidthChange(1)}
          >
            <div class="w-4 h-[1px] bg-current" />
          </div>
          <div
            class={[
              'py-1 rounded cursor-pointer transition-all flex items-center justify-center',
              props.strokeWidth === 2 ? 'bg-white shadow-xs text-[var(--brand)] font-bold' : 'text-gray-600',
            ]}
            onClick={() => props.onStrokeWidthChange(2)}
          >
            <div class="w-4 h-[2px] bg-current" />
          </div>
          <div
            class={[
              'py-1 rounded cursor-pointer transition-all flex items-center justify-center',
              props.strokeWidth === 4 ? 'bg-white shadow-xs text-[var(--brand)] font-bold' : 'text-gray-600',
            ]}
            onClick={() => props.onStrokeWidthChange(4)}
          >
            <div class="w-4 h-[4px] bg-current" />
          </div>
        </div>
      </div>
    </div>
  );
};
