import { Component, Show } from 'solid-js';

export interface SheetTableCellProps {
  coord: string;
  value: string;
  isSelected: boolean;
  isEditing: boolean;
  isHeaderRow: boolean;
  onClick: () => void;
  onDblClick: () => void;
  onUpdate: (value: string) => void;
  onEndEdit: () => void;
}

/**
 * SheetTableCell — 单个单元格只读/即时编辑呈现组件
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线与无斜杠透明度规范。
 */
export const SheetTableCell: Component<SheetTableCellProps> = (props) => {
  return (
    <td
      onClick={props.onClick}
      onDblClick={props.onDblClick}
      class={`px-2 py-1 border-r border-b border-[#e5e7eb] truncate max-w-[240px] relative ${
        props.isSelected
          ? 'bg-[rgba(var(--brand-rgb,37,99,235),0.12)] ring-2 ring-[var(--brand,#2563eb)] ring-inset font-medium'
          : props.isHeaderRow
          ? 'font-semibold bg-[#fafafa]'
          : 'text-[#374151]'
      }`}
      title={`${props.coord}: ${props.value}`}
    >
      <Show
        when={props.isEditing}
        fallback={<span>{props.value || '\u00A0'}</span>}
      >
        <input
          type="text"
          autofocus
          value={props.value}
          onInput={(e) => props.onUpdate(e.currentTarget.value)}
          onBlur={props.onEndEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === 'Tab' || e.key === 'Escape') {
              e.preventDefault();
              props.onEndEdit();
            }
          }}
          class="w-full h-full p-0 m-0 border-0 outline-none bg-white text-black font-mono text-xs"
        />
      </Show>
    </td>
  );
};

export default SheetTableCell;
