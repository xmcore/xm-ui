import { XM_Z_INDEX } from '@xmcore/tokens';
import { createSignal, createMemo, createEffect, onSettled, onCleanup, Show, For, Portal, type JSX, createTrackedEffect } from '../utils/solidCompat';

import type { CascaderOption, CascaderProps } from './cascaderTypes';
export type { CascaderOption, CascaderProps };

export function Cascader(props: CascaderProps) {
  const [isOpen, setIsOpen] = createSignal(false);
  const [activePaths, setActivePaths] = createSignal<(string | number)[]>([]);
  const [internalValue, setInternalValue] = createSignal<(string | number)[]>(props.value || []);
  const selectedValue = createMemo(() => (props.value !== undefined ? props.value : internalValue()) || []);
  const setSelectedValue = (val: (string | number)[]) => setInternalValue(val);
  const [popoverPos, setPopoverPos] = createSignal({ top: 0, left: 0, width: 180 });

  let triggerRef: HTMLDivElement | undefined;
  let dropdownRef: HTMLDivElement | undefined;

  const expandTrigger = () => props.expandTrigger || 'click';

  // 取得选中的完整路径文本（如 "华东 / 浙江 / 杭州"）
  const selectedLabelPath = createMemo(() => {
    const val = selectedValue();
    if (!val || val.length === 0) return '';
    const labels: string[] = [];
    let currentOptions = props.options || [];
    for (const v of val) {
      const match = currentOptions.find((opt) => opt.value === v);
      if (match) {
        labels.push(match.label);
        currentOptions = match.children || [];
      } else {
        break;
      }
    }
    return labels.join(' / ');
  });

  // 根据当前激活路径推导多列展开数据
  const columns = createMemo(() => {
    const cols: CascaderOption[][] = [props.options || []];
    const path = activePaths();
    let currentOptions = props.options || [];
    for (const v of path) {
      const match = currentOptions.find((opt) => opt.value === v);
      if (match && match.children && match.children.length > 0) {
        cols.push(match.children);
        currentOptions = match.children;
      } else {
        break;
      }
    }
    return cols;
  });

  const validColumns = createMemo(() =>
    columns().filter((col) => Array.isArray(col) && col.length > 0)
  );

  // 动态视口定位与防截断逃逸计算
  function updateDropdownPosition() {
    if (!triggerRef) return;
    const r = triggerRef.getBoundingClientRect();
    const gap = 4;
    const dropdownHeight = dropdownRef?.offsetHeight || 220;
    const colCount = Math.max(1, columns().length);
    const colWidth = 160;
    const dropdownWidth = dropdownRef?.offsetWidth || colCount * colWidth;
    const spaceBelow = window.innerHeight - r.bottom;
    const spaceAbove = r.top;
    const shouldShowUp = spaceBelow < dropdownHeight + 10 && spaceAbove > spaceBelow;

    let left = r.left;
    if (left + dropdownWidth > window.innerWidth - 12) {
      left = Math.max(12, window.innerWidth - dropdownWidth - 12);
    }

    setPopoverPos({
      top: shouldShowUp ? r.top - dropdownHeight - gap : r.bottom + gap,
      left,
      width: r.width,
    });
  }

  // 点击外部自动收起
  const handleClickOutside = (e: MouseEvent) => {
    const target = e.target as Node;
    if (triggerRef?.contains(target)) return;
    if (dropdownRef?.contains(target)) return;
    setIsOpen(false);
  };

  onSettled(() => {
    document.addEventListener('mousedown', handleClickOutside, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside, true);
    };
  });

  createTrackedEffect(() => {
    if (!isOpen()) return;
    // 打开时同步初始已选项作为展开路径
    setActivePaths([...selectedValue()]);
    updateDropdownPosition();
    requestAnimationFrame(() => updateDropdownPosition());

    const onReposition = () => updateDropdownPosition();
    window.addEventListener('scroll', onReposition, true);
    window.addEventListener('resize', onReposition);
    onCleanup(() => {
      window.removeEventListener('scroll', onReposition, true);
      window.removeEventListener('resize', onReposition);
    });
  });

  const handleOptionSelect = (
    option: CascaderOption,
    columnIndex: number,
    isLeaf: boolean,
  ) => {
    if (option.disabled || props.disabled) return;

    const nextPath = activePaths().slice(0, columnIndex);
    nextPath[columnIndex] = option.value;
    setActivePaths(nextPath);

    // 选中叶子节点闭环并触发变更
    if (isLeaf) {
      setSelectedValue(nextPath);
      setIsOpen(false);

      if (props.onChange) {
        const selectedOpts: CascaderOption[] = [];
        let opts = props.options || [];
        for (const v of nextPath) {
          const match = opts.find((o) => o.value === v);
          if (match) {
            selectedOpts.push(match);
            opts = match.children || [];
          }
        }
        props.onChange(nextPath, selectedOpts);
      }
    }
  };

  const handleOptionHover = (option: CascaderOption, columnIndex: number) => {
    if (expandTrigger() !== 'hover' || option.disabled || props.disabled) return;
    if (!option.children || option.children.length === 0) return;

    const nextPath = activePaths().slice(0, columnIndex);
    nextPath[columnIndex] = option.value;
    setActivePaths(nextPath);
    requestAnimationFrame(() => updateDropdownPosition());
  };

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation();
    if (props.disabled) return;
    setSelectedValue([]);
    setActivePaths([]);
    props.onChange?.([], []);
  };

  // 全生态统一尺寸规范（准则 14）
  const sizeClass = () => {
    switch (props.size) {
      case 'xs':
        return 'h-[26px] text-[11px] px-2 rounded-md';
      case 'md':
        return 'h-9 text-sm px-3 rounded-lg';
      case 'lg':
        return 'h-10 text-sm px-3.5 rounded-xl';
      case 'sm':
      default:
        return 'h-8 text-xs px-2.5 rounded-lg';
    }
  };

  return (
    <div
      ref={triggerRef}
      class={`relative inline-block w-full min-w-0 ${props.class || ''}`}
      style={props.style}
    >
      {/* 触发输入框 */}
      <div
        onClick={() => !props.disabled && setIsOpen((prev) => !prev)}
        class={`flex items-center justify-between border cursor-pointer select-none transition-all duration-150 bg-white ${sizeClass()} ${
          props.disabled
            ? 'opacity-50 cursor-not-allowed bg-[#f8fafc] border-[#e2e8f0]'
            : isOpen()
              ? 'border-[var(--brand,#1296DB)] ring-2 ring-[rgba(var(--brand-rgb,18,150,219),0.12)]'
              : 'border-[#e2e8f0] hover:border-[var(--brand,#1296DB)] hover:bg-[#fafafa]'
        }`}
      >
        <span
          class={`truncate font-normal ${
            selectedLabelPath() ? 'text-[#0f172a]' : 'text-[#94a3b8]'
          }`}
        >
          {selectedLabelPath() || props.placeholder || '请选择'}
        </span>

        <div class="flex items-center gap-1 shrink-0 ml-1">
          {/* 清除图标 */}
          <Show when={props.clearable && selectedValue().length > 0 && !props.disabled}>
            <button
              type="button"
              onClick={handleClear}
              class="text-[#94a3b8] hover:text-[#64748b] transition-colors p-0.5 rounded hover:bg-[rgba(0,0,0,0.05)]"
            >
              <div class="i-carbon-close-filled w-3.5 h-3.5" />
            </button>
          </Show>

          {/* 展开箭头 */}
          <div
            class={`i-carbon-chevron-down w-3.5 h-3.5 text-[#94a3b8] transition-transform duration-200 ${
              isOpen() ? 'rotate-180 text-[var(--brand,#1296DB)]' : ''
            }`}
          />
        </div>
      </div>

      {/* 级联下拉面板（Portal 顶层挂载，免疫父级 overflow 裁切） */}
      <Show when={isOpen()}>
        <Portal>
          <div
            ref={dropdownRef}
            class="fixed flex border border-[#e2e8f0] rounded-xl shadow-[0_10px_25px_-5px_rgba(0,0,0,0.08),0_4px_10px_-2px_rgba(0,0,0,0.03)] bg-white overflow-hidden select-none"
            style={{
              'z-index': String(XM_Z_INDEX.dropdown),
              top: `${popoverPos().top}px`,
              left: `${popoverPos().left}px`,
            }}
          >
            <style>{`
              .xm-cascader-col::-webkit-scrollbar { width: 4px; }
              .xm-cascader-col::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 2px; }
              .xm-cascader-col::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
            `}</style>

            <For keyed={false} each={validColumns()}>
              {(columnData, colIndex) => (
                <div class="xm-cascader-col w-40 max-h-56 overflow-y-auto border-r border-[#f1f5f9] last:border-r-0 py-1">
                  <For keyed={false} each={(columnData() || []).filter(Boolean)}>
                    {(opt) => {
                      const isSelected = createMemo(() => activePaths()[colIndex] === opt().value);
                      const isConfirmed = createMemo(() => selectedValue()[colIndex] === opt().value);
                      const hasChildren = createMemo(() => !!(opt().children && opt().children.length > 0));

                      return (
                        <div
                          onClick={() => handleOptionSelect(opt(), colIndex, !hasChildren())}
                          onMouseEnter={() => handleOptionHover(opt(), colIndex)}
                          class={`group mx-1 my-0.5 px-2.5 py-1.5 text-xs rounded-md flex items-center justify-between cursor-pointer transition-all duration-150 ${
                            opt().disabled
                              ? 'opacity-40 cursor-not-allowed'
                              : isSelected()
                                ? 'bg-[rgba(var(--brand-rgb,18,150,219),0.08)] text-[var(--brand,#1296DB)] font-semibold'
                                : 'text-[#334155] hover:bg-[#f1f5f9]'
                          }`}
                        >
                          <span class="truncate leading-none">{opt().label}</span>

                          <div class="flex items-center gap-1 shrink-0 ml-1">
                            <Show when={isConfirmed() && !hasChildren()}>
                              <div class="i-carbon-checkmark w-3.5 h-3.5 text-[var(--brand,#1296DB)]" />
                            </Show>
                            <Show when={hasChildren()}>
                              <div class="i-carbon-chevron-right w-3.5 h-3.5 text-[#94a3b8] group-hover:text-[var(--brand,#1296DB)] transition-colors" />
                            </Show>
                          </div>
                        </div>
                      );
                    }}
                  </For>
                </div>
              )}
            </For>
          </div>
        </Portal>
      </Show>
    </div>
  );
}
