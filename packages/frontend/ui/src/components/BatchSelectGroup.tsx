import { Component, Show } from 'solid-js';
import { Checkbox } from './Checkbox';
import { IconButton } from './IconButton';

export interface BatchSelectGroupProps {
  totalCount: number;
  selectedCount: number;
  onSelectAll: () => void;
  onInvertSelection: () => void;
  onClearSelection?: () => void;
  showCount?: boolean;
  disabled?: boolean;
  class?: string;
  variant?: 'button' | 'icon';
  /** 与表格第一列 48px 选择列像素级垂直对齐模式 (抵消 ProDataView 内边距，使 Checkbox 精确落在 x=24px 中心轴) */
  tableAlign?: boolean;
  /** 全选按钮悬浮说明。跨分页时由调用方写明范围。 */
  selectAllTitle?: string;
  /** 反选按钮悬浮说明 */
  invertTitle?: string;
}

/**
 * BatchSelectGroup — 全生态通用的【全选 / 反选】批量选择控制原子组件
 * 广泛适用于卡片阵列、数据列表、多开设备矩阵等各类多选场景。
 * 遵循 SolidJS 2.0 规范与 300 行死锁红线。
 */
export const BatchSelectGroup: Component<BatchSelectGroupProps> = (props) => {
  const isAll = () => props.totalCount > 0 && props.selectedCount === props.totalCount;
  const isPartial = () => props.selectedCount > 0 && props.selectedCount < props.totalCount;

  const handleCheckboxChange = () => {
    if (props.disabled || props.totalCount === 0) return;
    if (isAll()) {
      props.onClearSelection?.();
    } else {
      props.onSelectAll();
    }
  };

  const renderButtons = () => (
    <Show
      when={props.variant === 'icon'}
      fallback={
        <div class="flex items-center gap-1">
          <button
            type="button"
            onClick={() => !props.disabled && props.onSelectAll()}
            disabled={props.disabled || props.totalCount === 0}
            style={isAll() ? { 'background-color': 'var(--product-brand, var(--brand, #2f7ef6))' } : undefined}
            class={`px-1.5 py-0.5 rounded text-[11px] font-medium transition cursor-pointer whitespace-nowrap active:scale-95 ${
              isAll()
                ? 'bg-[var(--brand)] text-white'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
            }`}
            title={props.selectAllTitle || '勾选当前所有项'}
          >
            全选
          </button>

          <button
            type="button"
            onClick={() => !props.disabled && props.onInvertSelection()}
            disabled={props.disabled || props.totalCount === 0}
            class="px-1.5 py-0.5 rounded text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)] transition cursor-pointer whitespace-nowrap active:scale-95"
            title={props.invertTitle || '反向勾选当前未选项'}
          >
            反选
          </button>
        </div>
      }
    >
      <div class="flex items-center gap-1">
        <button
          type="button"
          onClick={() => !props.disabled && props.totalCount > 0 && props.onInvertSelection()}
          disabled={props.disabled || props.totalCount === 0}
          title="反向选择未选项"
          class={`w-[18px] h-[18px] flex items-center justify-center rounded border transition cursor-pointer select-none active:scale-95 ${
            props.disabled || props.totalCount === 0
              ? 'opacity-40 cursor-not-allowed border-[var(--border,#e5e7eb)] text-[var(--text-muted,#9ca3af)]'
              : 'border-[var(--border,#d1d5db)] bg-[var(--bg-card,#fff)] text-[var(--text-secondary,#4b5563)] hover:border-[var(--brand,#07c160)] hover:text-[var(--brand,#07c160)]'
          }`}
        >
          <span class="i-carbon-arrows-horizontal text-[11px]" />
        </button>
      </div>
    </Show>
  );

  const renderCount = () => (
    <Show when={props.showCount !== false && props.selectedCount > 0}>
      <div class="flex items-center gap-1 pl-1 border-l border-[var(--border)] text-[11px] text-[var(--text-muted)]">
        <span
          class="font-mono font-semibold text-[var(--brand)]"
          style={{ color: 'var(--product-brand, var(--brand, #2f7ef6))' }}
        >
          {props.selectedCount}
        </span>
        <span>/</span>
        <span class="font-mono">{props.totalCount}</span>
      </div>
    </Show>
  );

  return (
    <Show
      when={props.tableAlign}
      fallback={
        <div
          class={`inline-flex items-center gap-1.5 bg-[var(--bg-secondary)] border border-[var(--border)] px-2 py-0.5 rounded-lg select-none text-xs ${
            props.disabled ? 'opacity-50 pointer-events-none' : ''
          } ${props.class || ''}`}
        >
          {/* 状态勾选框 */}
          <div class="flex items-center" title={isAll() ? '取消全选' : '全部选择'}>
            <Checkbox
              checked={isAll() || isPartial()}
              onChange={handleCheckboxChange}
              disabled={props.disabled || props.totalCount === 0}
            />
          </div>
          {renderButtons()}
          {renderCount()}
        </div>
      }
    >
      <div
        class={`inline-flex items-center shrink-0 ${
          props.disabled ? 'opacity-50 pointer-events-none' : ''
        } ${props.class || ''}`}
      >
        {/* 与表格第一列 48px 像素级垂直对齐的 Checkbox 独立容器 (中心位于 x=24px) */}
        <div
          class="w-[48px] h-8 flex items-center justify-center shrink-0"
          title={isAll() ? '取消全选' : '全部选择'}
        >
          <Checkbox
            checked={isAll() || isPartial()}
            onChange={handleCheckboxChange}
            disabled={props.disabled || props.totalCount === 0}
          />
        </div>

        {/* 紧随其后的操作胶囊 */}
        <div class="inline-flex items-center gap-1 bg-[var(--bg-secondary)] border border-[var(--border)] px-1.5 py-0.5 rounded-lg select-none text-xs">
          {renderButtons()}
          {renderCount()}
        </div>
      </div>
    </Show>
  );
};
