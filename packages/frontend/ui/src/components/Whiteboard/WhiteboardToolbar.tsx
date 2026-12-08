import { Component, For } from 'solid-js';
import { IconButton } from '../IconButton';
import type { WhiteboardTool } from './WhiteboardTypes';

export interface WhiteboardToolbarProps {
  currentTool: WhiteboardTool;
  onSelectTool: (tool: WhiteboardTool) => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onClear?: () => void;
  onExport?: () => void;
  class?: string;
}

interface ToolItem {
  key: WhiteboardTool;
  title: string;
  icon: string;
  shortcut: string;
}

const TOOLS: ToolItem[] = [
  { key: 'select', title: '选择工具', icon: 'i-carbon-cursor-1', shortcut: 'V' },
  { key: 'hand', title: '平移画布', icon: 'i-carbon-pan-horizontal', shortcut: 'H' },
  { key: 'rectangle', title: '手绘矩形', icon: 'i-carbon-rectangle', shortcut: 'R' },
  { key: 'diamond', title: '手绘菱形', icon: 'i-carbon-shape-join', shortcut: 'D' },
  { key: 'ellipse', title: '手绘圆形', icon: 'i-carbon-circle-dash', shortcut: 'O' },
  { key: 'arrow', title: '手绘箭头', icon: 'i-carbon-arrow-up-right', shortcut: 'A' },
  { key: 'line', title: '手绘线条', icon: 'i-carbon-line', shortcut: 'L' },
  { key: 'freedraw', title: '手绘自由笔', icon: 'i-carbon-draw', shortcut: 'P' },
  { key: 'text', title: '手绘文本', icon: 'i-carbon-text-font', shortcut: 'T' },
  { key: 'eraser', title: '橡皮擦', icon: 'i-carbon-erase', shortcut: 'E' },
];

export const WhiteboardToolbar: Component<WhiteboardToolbarProps> = (props) => {
  return (
    <div
      class={[
        'flex items-center gap-1 p-1.5 rounded-xl shadow-lg border border-[var(--border-subtle,#e5e7eb)] bg-[rgba(255,255,255,0.95)] backdrop-blur-sm z-30 transition-all select-none',
        props.class,
      ]}
    >
      {/* 核心绘图工具集 */}
      <For keyed={false} each={TOOLS}>
        {(tool) => {
          const isActive = () => props.currentTool === tool().key;
          return (
            <div class="relative group">
              <IconButton
                icon={tool().icon}
                variant={isActive() ? 'primary' : 'ghost'}
                size="sm"
                aria-label={`${tool().title} (${tool().shortcut})`}
                onClick={() => props.onSelectTool(tool().key)}
                class={isActive() ? 'shadow-sm' : 'text-gray-600 hover:text-gray-900'}
              />
              {/* 微提示角标 */}
              <span class="absolute -bottom-1 -right-1 text-[9px] font-mono text-gray-400 pointer-events-none group-hover:text-[var(--brand)]">
                {tool().shortcut}
              </span>
            </div>
          );
        }}
      </For>

      {/* 分隔线 */}
      <div class="w-[1px] h-6 bg-gray-200 mx-1" />

      {/* 历史动作 */}
      <IconButton
        icon="i-carbon-undo"
        variant="ghost"
        size="sm"
        disabled={!props.canUndo}
        aria-label="撤销 (Ctrl+Z)"
        onClick={() => props.onUndo?.()}
        class="text-gray-600 hover:text-gray-900"
      />
      <IconButton
        icon="i-carbon-redo"
        variant="ghost"
        size="sm"
        disabled={!props.canRedo}
        aria-label="重做 (Ctrl+Y)"
        onClick={() => props.onRedo?.()}
        class="text-gray-600 hover:text-gray-900"
      />

      {/* 分隔线 */}
      <div class="w-[1px] h-6 bg-gray-200 mx-1" />

      {/* 清空与导出 */}
      <IconButton
        icon="i-carbon-trash-can"
        variant="ghost"
        size="sm"
        aria-label="清空画卷"
        confirmTitle="确定清空整张画板吗？"
        confirmDescription="此操作将移除画卷上的所有绘制图元，无法撤销。"
        confirmOkVariant="danger"
        onConfirm={() => props.onClear?.()}
        class="text-red-500 hover:bg-red-50"
      />
      <IconButton
        icon="i-carbon-download"
        variant="ghost"
        size="sm"
        aria-label="导出画卷"
        onClick={() => props.onExport?.()}
        class="text-gray-600 hover:text-gray-900"
      />
    </div>
  );
};
