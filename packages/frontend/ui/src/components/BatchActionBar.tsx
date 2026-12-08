import { Component, JSX, Show, mergeProps } from '../utils/solidCompat';
import { IconButton } from './IconButton';
import { Checkbox } from './Checkbox';

export interface BatchActionBarProps {
  /** 列表总数量 */
  totalCount: number;
  /** 当前已选择数量 */
  selectedCount: number;
  /** 全选回调 */
  onSelectAll: () => void;
  /** 反向选择回调 */
  onInvertSelection: () => void;
  /** 清空选择回调 */
  onClearSelection?: () => void;
  /** 批量操作区域插槽（如批量删除、批量重新解析按钮等） */
  actions?: JSX.Element;
  /** 子元素（可作为替代 actions 的内容） */
  children?: JSX.Element;
  /** 提示文案前缀（默认: "已选"） */
  selectedPrefix?: string;
  /** 按钮形态模式：'icon' (纯图标按钮，推荐) | 'text' (文本文字按钮) | 'both' (图标加字) */
  mode?: 'icon' | 'text' | 'both';
  /** 是否禁用操作 */
  disabled?: boolean;
  /** 容器额外样式类名 */
  class?: string;
  /** 视觉外观变体：'default' (微灰底轻量卡片) | 'card' (纯白微阴影卡片) | 'ghost' (无背景极简) */
  variant?: 'default' | 'card' | 'ghost';
}

/**
 * BatchActionBar — 全生态通用的【全选 / 反选 / 批量操作】工具条组件
 *
 * 广泛适用于知识库文件列表、多设备矩阵批量操作、素材管理、数据列表等场景。
 * 支持图标级高密度操作，无缝集成 Checkbox、IconButton，严格遵守 SolidJS 2.0 规范与 300 行红线。
 */
export const BatchActionBar: Component<BatchActionBarProps> = (rawProps) => {
  const props = mergeProps(
    {
      selectedPrefix: '已选',
      mode: 'icon' as const,
      variant: 'default' as const,
      disabled: false,
    },
    rawProps,
  );

  const isAll = () => props.totalCount > 0 && props.selectedCount === props.totalCount;
  const isPartial = () => props.selectedCount > 0 && props.selectedCount < props.totalCount;

  const handleCheckboxToggle = () => {
    if (props.disabled || props.totalCount === 0) return;
    if (isAll()) {
      props.onClearSelection?.();
    } else {
      props.onSelectAll();
    }
  };

  const containerBgClass = () => {
    switch (props.variant) {
      case 'card':
        return 'bg-white border border-[#e5e7eb] shadow-sm';
      case 'ghost':
        return 'bg-transparent border border-transparent';
      case 'default':
      default:
        return 'bg-[#f9fafb] border border-[#e5e7eb]';
    }
  };

  return (
    <div
      class={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl transition-all select-none text-xs ${containerBgClass()} ${
        props.disabled ? 'opacity-50 pointer-events-none' : ''
      } ${props.class || ''}`}
    >
      {/* 左侧：选择状态与全选/反选快捷按钮 */}
      <div class="flex items-center gap-2 flex-wrap">
        {/* Checkbox 全选/取消全选 (单一入口，彻底杜绝重复全选图标) */}
        <div class="flex items-center" title={isAll() ? '取消全选' : '全部选择'}>
          <Checkbox
            checked={isAll() || isPartial()}
            onChange={handleCheckboxToggle}
            disabled={props.disabled || props.totalCount === 0}
          />
        </div>

        {/* 模式一：纯图标按钮（反选：与 Checkbox 风格、大小、圆角严格保持一致） */}
        <Show when={props.mode === 'icon' || props.mode === 'both'}>
          <div class="flex items-center">
            <button
              type="button"
              onClick={() => !props.disabled && props.totalCount > 0 && props.onInvertSelection()}
              disabled={props.disabled || props.totalCount === 0}
              title="反向勾选当前未选项"
              class={`w-[18px] h-[18px] flex items-center justify-center rounded border transition cursor-pointer select-none active:scale-95 ${
                props.disabled || props.totalCount === 0
                  ? 'opacity-40 cursor-not-allowed border-[#e5e7eb] text-gray-300'
                  : 'border-[#d1d5db] bg-white text-[#4b5563] hover:border-[var(--brand,#07c160)] hover:text-[var(--brand,#07c160)]'
              }`}
            >
              <span class="i-carbon-arrows-horizontal text-[11px]" />
            </button>
          </div>
        </Show>

        {/* 模式二：文本文字按钮 */}
        <Show when={props.mode === 'text'}>
          <div class="flex items-center gap-1">
            <button
              type="button"
              onClick={() => !props.disabled && props.onSelectAll()}
              disabled={props.disabled || props.totalCount === 0}
              class={`px-2 py-0.5 rounded text-[11px] font-medium transition cursor-pointer whitespace-nowrap active:scale-95 ${
                isAll()
                  ? 'bg-[#111827] text-white'
                  : 'text-[#374151] hover:bg-[#e5e7eb]'
              }`}
            >
              全选
            </button>
            <button
              type="button"
              onClick={() => !props.disabled && props.onInvertSelection()}
              disabled={props.disabled || props.totalCount === 0}
              class="px-2 py-0.5 rounded text-[11px] font-medium text-[#374151] hover:bg-[#e5e7eb] transition cursor-pointer whitespace-nowrap active:scale-95"
            >
              反选
            </button>
          </div>
        </Show>

        {/* 数量统计展示 */}
        <div class="flex items-center gap-1 text-[11px] text-[#6b7280] pl-1 border-l border-[#e5e7eb]">
          <Show
            when={props.selectedCount > 0}
            fallback={
              <span>共 <strong class="font-mono text-[#374151]">{props.totalCount}</strong> 项</span>
            }
          >
            <span>{props.selectedPrefix}</span>
            <span class="font-mono font-bold text-[#2563eb] text-xs">
              {props.selectedCount}
            </span>
            <span>/</span>
            <span class="font-mono text-[#4b5563]">{props.totalCount}</span>
            <span>项</span>
          </Show>
        </div>
      </div>

      {/* 右侧：批量操作动作插槽 */}
      <div class="flex items-center gap-2 shrink-0">
        {props.actions || props.children}
      </div>
    </div>
  );
};
