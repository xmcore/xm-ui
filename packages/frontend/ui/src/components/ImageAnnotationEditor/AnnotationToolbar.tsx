/**
 * AnnotationToolbar.tsx — 图片批注工具条
 * 严格遵守 AGENTS.md 铁律：100% 采用 @xmcore/ui 标准控制件，零 Emoji，单文件 ≤ 300 行。
 */

import { Component, For } from 'solid-js';
import type { AnnotationToolType } from './types';
import { Button } from '../Button';
import { IconButton } from '../IconButton';

export interface AnnotationToolbarProps {
  currentTool: AnnotationToolType;
  onSelectTool: (tool: AnnotationToolType) => void;
  currentColor: string;
  onSelectColor: (color: string) => void;
  currentWidth: number;
  onSelectWidth: (width: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onClear: () => void;
  onSave: () => void;
  onCancel?: () => void;
  saving?: boolean;
}

const PALETTE = ['#EF4444', '#F59E0B', '#10B981', '#2563EB', '#8B5CF6', '#111827'];
const LINE_WIDTHS = [
  { label: '细', value: 2 },
  { label: '中', value: 4 },
  { label: '粗', value: 8 },
];

export const AnnotationToolbar: Component<AnnotationToolbarProps> = (props) => {
  return (
    <div class="h-12 px-3 border-b border-[#e5e7eb] bg-white flex items-center justify-between gap-2 shrink-0 select-none overflow-x-auto">
      {/* 左侧主要工具组 */}
      <div class="flex items-center gap-1">
        <IconButton
          icon="i-carbon-pen"
          size="sm"
          variant={props.currentTool === 'pen' ? 'primary' : 'ghost'}
          onClick={() => props.onSelectTool('pen')}
          title="自由画笔"
        />
        <IconButton
          icon="i-carbon-checkbox"
          size="sm"
          variant={props.currentTool === 'rect' ? 'primary' : 'ghost'}
          onClick={() => props.onSelectTool('rect')}
          title="矩形标注框"
        />
        <IconButton
          icon="i-carbon-radio-button"
          size="sm"
          variant={props.currentTool === 'ellipse' ? 'primary' : 'ghost'}
          onClick={() => props.onSelectTool('ellipse')}
          title="圆圈/椭圆标注"
        />
        <IconButton
          icon="i-carbon-arrow-up-right"
          size="sm"
          variant={props.currentTool === 'arrow' ? 'primary' : 'ghost'}
          onClick={() => props.onSelectTool('arrow')}
          title="指示箭头"
        />
        <IconButton
          icon="i-carbon-text-font"
          size="sm"
          variant={props.currentTool === 'text' ? 'primary' : 'ghost'}
          onClick={() => props.onSelectTool('text')}
          title="文字批注"
        />
        <IconButton
          icon="i-carbon-grid"
          size="sm"
          variant={props.currentTool === 'mosaic' ? 'primary' : 'ghost'}
          onClick={() => props.onSelectTool('mosaic')}
          title="局部马赛克打码"
        />

        <div class="w-[1px] h-5 bg-[#e5e7eb] mx-1" />

        {/* 调色板 */}
        <div class="flex items-center gap-1">
          <For keyed={false} each={PALETTE}>
            {(c) => (
              <button
                type="button"
                onClick={() => props.onSelectColor(c)}
                class={`w-5 h-5 rounded-full border transition cursor-pointer ${
                  props.currentColor === c ? 'border-[#111827] scale-110 shadow-sm' : 'border-transparent'
                }`}
                style={{ 'background-color': c }}
                title={`颜色 ${c()}`}
              />
            )}
          </For>
        </div>

        <div class="w-[1px] h-5 bg-[#e5e7eb] mx-1" />

        {/* 线宽选择 */}
        <div class="flex items-center gap-1">
          <For keyed={false} each={LINE_WIDTHS}>
            {(lw) => (
              <Button
                size="sm"
                variant={props.currentWidth === lw().value ? 'primary' : 'secondary'}
                onClick={() => props.onSelectWidth(lw().value)}
                class="px-2 py-0.5 text-xs h-6"
              >
                {lw().label}
              </Button>
            )}
          </For>
        </div>
      </div>

      {/* 右侧动作控制 */}
      <div class="flex items-center gap-1.5 shrink-0">
        <IconButton
          icon="i-carbon-undo"
          size="sm"
          disabled={!props.canUndo}
          onClick={props.onUndo}
          title="撤销"
        />
        <IconButton
          icon="i-carbon-redo"
          size="sm"
          disabled={!props.canRedo}
          onClick={props.onRedo}
          title="重做"
        />
        <IconButton
          icon="i-carbon-trash-can"
          size="sm"
          confirmTitle="确定清空全部标注吗？"
          confirmOkVariant="danger"
          onConfirm={props.onClear}
          title="清空标注"
        />

        <div class="w-[1px] h-5 bg-[#e5e7eb] mx-1" />

        {props.onCancel && (
          <Button size="sm" variant="secondary" onClick={props.onCancel}>
            取消
          </Button>
        )}
        <Button
          size="sm"
          variant="primary"
          loading={props.saving}
          onClick={props.onSave}
          icon="i-carbon-save"
        >
          完成并保存
        </Button>
      </div>
    </div>
  );
};
