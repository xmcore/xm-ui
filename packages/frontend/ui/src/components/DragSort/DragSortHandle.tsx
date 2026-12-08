import { createSignal, Show, type JSX, Component } from '../../utils/solidCompat';
import { Popover } from '../Popover';
import { Tooltip } from '../Tooltip';
import type { DragHandleProps } from '../../hooks/useDragSort';

export interface DragSortHandleProps {
  /** 当前项的唯一 ID */
  id: string;
  /** 当前项在列表中的序号（1-based，如第 1 个则为 1） */
  currentPosition: number;
  /** 列表中总项数 */
  totalItems: number;
  /** 从 useDragSort 获得的 getHandleProps 注入 */
  handleProps?: DragHandleProps;
  /** 位序编程式调整方法集合 */
  onMoveToPosition?: (id: string, targetPosition: number) => void;
  onMoveToTop?: (id: string) => void;
  onMoveToBottom?: (id: string) => void;
  onMoveUp?: (id: string) => void;
  onMoveDown?: (id: string) => void;
  /** 自定义手柄图标，默认使用 'i-carbon-draggable' */
  icon?: string;
  /** 外部样式类名 */
  class?: string;
  /** 是否禁用调整 */
  disabled?: boolean;
}

export const DragSortHandle: Component<DragSortHandleProps> = (props) => {
  const [open, setOpen] = createSignal(false);
  const [targetInput, setTargetInput] = createSignal<string>('');

  const handleApplyPosition = () => {
    const num = parseInt(targetInput(), 10);
    if (!isNaN(num) && num >= 1 && num <= props.totalItems) {
      props.onMoveToPosition?.(props.id, num);
      setOpen(false);
      setTargetInput('');
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleApplyPosition();
    }
  };

  return (
    <Popover
      trigger="click"
      placement="bottomRight"
      open={open()}
      onOpenChange={setOpen}
      noPadding={true}
      content={
        <div 
          class="w-60 bg-white border border-[#E2E8F0] shadow-xl rounded-2xl p-3 select-none text-slate-800"
          onClick={(e: MouseEvent) => e.stopPropagation()}
        >
          {/* 顶部当前排位标题 */}
          <div class="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-100">
            <span class="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <span class="i-carbon-arrows-vertical text-brand text-sm" />
              调整排序位次
            </span>
            <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              第 {props.currentPosition} 位 / 共 {props.totalItems} 项
            </span>
          </div>

          {/* 快捷动作按钮组 */}
          <div class="grid grid-cols-2 gap-1.5 mb-3">
            <button
              type="button"
              disabled={props.currentPosition <= 1}
              onClick={() => {
                props.onMoveToTop?.(props.id);
                setOpen(false);
              }}
              class="flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-bold rounded-xl border border-slate-200 hover:border-brand hover:text-brand hover:bg-slate-50 transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <span class="i-carbon-page-first text-sm" /> 置于首位
            </button>
            <button
              type="button"
              disabled={props.currentPosition >= props.totalItems}
              onClick={() => {
                props.onMoveToBottom?.(props.id);
                setOpen(false);
              }}
              class="flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-bold rounded-xl border border-slate-200 hover:border-brand hover:text-brand hover:bg-slate-50 transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <span class="i-carbon-page-last text-sm" /> 置于末尾
            </button>
            <button
              type="button"
              disabled={props.currentPosition <= 1}
              onClick={() => {
                props.onMoveUp?.(props.id);
                setOpen(false);
              }}
              class="flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-bold rounded-xl border border-slate-200 hover:border-brand hover:text-brand hover:bg-slate-50 transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <span class="i-carbon-arrow-up text-sm" /> 向前移一位
            </button>
            <button
              type="button"
              disabled={props.currentPosition >= props.totalItems}
              onClick={() => {
                props.onMoveDown?.(props.id);
                setOpen(false);
              }}
              class="flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-bold rounded-xl border border-slate-200 hover:border-brand hover:text-brand hover:bg-slate-50 transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <span class="i-carbon-arrow-down text-sm" /> 向后移一位
            </button>
          </div>

          {/* 自定义排到第几位输入区 */}
          <div class="pt-2 border-t border-slate-100 flex items-center gap-1.5">
            <span class="text-xs text-slate-500 font-medium shrink-0">排到第</span>
            <input
              type="number"
              min={1}
              max={props.totalItems}
              placeholder={String(props.currentPosition)}
              value={targetInput()}
              onInput={(e) => setTargetInput(e.currentTarget.value)}
              onKeyDown={handleKeyDown}
              class="w-16 h-8 px-2 text-center text-xs font-bold rounded-lg border border-slate-200 focus:outline-none focus:border-brand bg-slate-50"
            />
            <span class="text-xs text-slate-500 font-medium shrink-0">位</span>
            <button
              type="button"
              onClick={handleApplyPosition}
              class="flex-1 h-8 rounded-lg bg-brand text-white text-xs font-bold hover:opacity-90 transition-all cursor-pointer"
            >
              确认
            </button>
          </div>
        </div>
      }
    >
      <Tooltip content="按住拖拽排序 / 点击调整位序">
        <div
          {...(props.handleProps || {})}
          class={`flex items-center justify-center w-7 h-7 rounded-xl border border-[#E2E8F0] bg-white text-slate-500 hover:text-brand hover:border-brand hover:bg-slate-50 transition-all cursor-grab active:cursor-grabbing shadow-2xs select-none touch-none ${props.class || ''}`}
          onClick={(e: MouseEvent) => {
            e.stopPropagation();
            if (props.handleProps?.isJustDragged?.()) {
              return;
            }
            if (!props.disabled) {
              setOpen(!open());
            }
          }}
        >
          <span class={`${props.icon || 'i-carbon-draggable text-base'} pointer-events-none select-none`} />
        </div>
      </Tooltip>
    </Popover>
  );
};

export default DragSortHandle;
