import type { Component } from 'solid-js';
import { Show, For, createSignal, createMemo, createEffect, onCleanup, createTrackedEffect } from '../../utils/solidCompat';
import { parseSpreadsheets, type SheetData } from './officeParser';
import { fpTheme } from './fpTheme';
import {
  getColumnLabel,
  parseCellCoordinate,
  formatSheetToMarkdown,
  formatSheetToTsv,
} from './sheetTableHelper';
import { SheetTableCell } from './SheetTableCell';
import { writeSystemClipboardText } from '@xmcore/utils'

export interface SheetTableViewerProps {
  filename: string;
  textContent?: string;
  url?: string;
  onOpenNative?: () => void;
  onDownload?: () => void;
  onSave?: (newContent: string) => void | Promise<void>;
}

/**
 * SheetTableViewer — 全生态通用 Excel / CSV 交互式电子表格阅读与即时协同编辑中枢
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行死锁红线与无斜杠透明度规范。
 */
export const SheetTableViewer: Component<SheetTableViewerProps> = (props) => {
  const [activeSheetIndex, setActiveSheetIndex] = createSignal(0);
  const [copied, setCopied] = createSignal(false);
  const [selectedCoord, setSelectedCoord] = createSignal<string>('A1');
  const [editingCell, setEditingCell] = createSignal<{ row: number; col: number } | null>(null);
  const [activeRows, setActiveRows] = createSignal<string[][]>([]);
  const [isSaving, setIsSaving] = createSignal(false);
  const [hasChanges, setHasChanges] = createSignal(false);

  const sheets = createMemo<SheetData[]>(() => parseSpreadsheets(props.textContent || '', props.filename));

  createTrackedEffect(() => {
    const sList = sheets();
    const sheet = sList[activeSheetIndex()] || sList[0];
    if (sheet && sheet.rows) {
      setActiveRows(sheet.rows.map((r) => [...r]));
      setHasChanges(false);
    }
  });

  const selectedIndices = createMemo(() => parseCellCoordinate(selectedCoord()) || { row: 0, col: 0 });

  const currentCellValue = () => {
    const { row, col } = selectedIndices();
    const rows = activeRows();
    return rows[row]?.[col] ?? '';
  };

  const updateCellValue = (rowIdx: number, colIdx: number, val: string) => {
    setActiveRows((prev) => {
      const copy = prev.map((r) => [...r]);
      while (copy.length <= rowIdx) copy.push([]);
      while (copy[rowIdx].length <= colIdx) copy[rowIdx].push('');
      copy[rowIdx][colIdx] = val;
      return copy;
    });
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!props.onSave) return;
    setIsSaving(true);
    try {
      const md = formatSheetToMarkdown(activeRows());
      await props.onSave(md);
      setHasChanges(false);
    } finally {
      setIsSaving(false);
    }
  };

  createTrackedEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        void handleSave();
      }
    };
    window.addEventListener('keydown', onKey);
    onCleanup(() => window.removeEventListener('keydown', onKey));
  });

  const handleCopyCurrentSheet = async () => {
    const tsv = formatSheetToTsv(activeRows());
    if (!tsv) return;
    try {
    await writeSystemClipboardText(tsv).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') });
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const addRow = () => {
    setActiveRows((prev) => {
      const maxC = Math.max(...prev.map((r) => r.length), 3);
      return [...prev, new Array(maxC).fill('')];
    });
    setHasChanges(true);
  };

  const addCol = () => {
    setActiveRows((prev) => prev.map((r) => [...r, '']));
    setHasChanges(true);
  };

  const maxCols = createMemo(() => Math.max(...activeRows().map((r) => r.length), 1));
  const colIndices = createMemo(() => Array.from({ length: maxCols() }, (_, i) => i));

  return (
    <div class={`relative w-full h-full flex flex-col overflow-hidden ${fpTheme.docRoot} select-text font-sans`}>
      {/* 顶部主工具栏 */}
      <div class={`flex items-center justify-between px-4 py-2 select-none shrink-0 ${fpTheme.docHeader}`}>
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="flex items-center gap-1.5 text-xs text-[var(--brand,#2563eb)] font-semibold truncate max-w-[200px]" title={props.filename}>
            <span class="i-carbon-table text-sm shrink-0" />
            <span class="truncate">{props.filename}</span>
          </div>
          <span class={`text-[11px] font-mono shrink-0 ${fpTheme.docMuted}`}>
            {activeRows().length} 行 × {maxCols()} 列
          </span>
          <Show when={hasChanges()}>
            <span class={`${fpTheme.badge} shrink-0`}>
              有未保存修改
            </span>
          </Show>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={addRow}
            class={fpTheme.ghostBtnPlain}
            title="在末尾新增一行"
          >
            + 行
          </button>
          <button
            type="button"
            onClick={addCol}
            class={fpTheme.ghostBtnPlain}
            title="在末尾新增一列"
          >
            + 列
          </button>
          <button
            type="button"
            onClick={handleCopyCurrentSheet}
            class={fpTheme.ghostBtn}
            title="以制表符 (TSV) 格式复制表格"
          >
            <span class={copied() ? 'i-carbon-checkmark text-[var(--brand,#2563eb)]' : 'i-carbon-copy'} />
            <span>{copied() ? '已复制' : '复制'}</span>
          </button>
          <Show when={props.onSave}>
            <button
              type="button"
              onClick={handleSave}
              disabled={isSaving()}
              class="flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-[var(--brand,#2563eb)] hover:brightness-110 text-white transition cursor-pointer border-0 shadow active:scale-95 disabled:opacity-50"
            >
              <span class={isSaving() ? 'i-carbon-circle-dash animate-spin' : 'i-carbon-save'} />
              <span>{isSaving() ? '正在保存...' : '保存修改'}</span>
            </button>
          </Show>
          <Show when={props.onOpenNative}>
            <button
              type="button"
              onClick={props.onOpenNative}
              class={`flex items-center gap-1 ${fpTheme.ghostBtn} text-[var(--brand,#2563eb)]`}
            >
              <span class="i-carbon-application" />
              <span>本地打开</span>
            </button>
          </Show>
        </div>
      </div>

      {/* Excel 经典公式与输入条 (fx Formula Bar) */}
      <div class={fpTheme.tableBar}>
        <div class="px-2 py-0.5 rounded bg-[var(--brand-10,rgba(37,99,235,0.1))] text-[var(--brand,#2563eb)] font-mono text-xs font-bold w-14 text-center shrink-0">
          {selectedCoord()}
        </div>
        <span class={`text-xs font-serif italic shrink-0 font-bold ${fpTheme.docMuted}`}>fx</span>
        <input
          type="text"
          value={currentCellValue()}
          onInput={(e) => {
            const { row, col } = selectedIndices();
            updateCellValue(row, col, e.currentTarget.value);
          }}
          placeholder="在选中单元格输入数值或文本..."
          class="flex-1 bg-transparent border-0 text-[var(--text-primary)] text-xs font-mono focus:outline-none placeholder-[var(--text-muted)]"
        />
      </div>

      {/* 核心电子表格视口 */}
      <div class="flex-1 w-full overflow-auto bg-white text-[#111827] xm-scrollbar">
        <table class="w-full border-collapse text-xs table-fixed">
          <thead class="sticky top-0 z-20 bg-[#f3f4f6] text-[#4b5563] shadow-sm select-none">
            <tr>
              <th class="w-12 min-w-[48px] p-1.5 border-r border-b border-[#d1d5db] bg-[#e5e7eb] text-center font-mono text-[10px]">
                #
              </th>
              <For keyed={false} each={colIndices()}>
                {(colIdx) => (
                  <th class="min-w-[100px] max-w-[240px] px-2 py-1.5 border-r border-b border-[#d1d5db] text-center font-mono font-semibold text-[11px] truncate">
                    {getColumnLabel(colIdx())}
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For keyed={false} each={activeRows()}>
              {(row, rowIdx) => (
                <tr class="hover:bg-[rgba(var(--brand-rgb,37,99,235),0.05)] transition-colors group">
                  <td class="w-12 min-w-[48px] p-1 border-r border-b border-[#e5e7eb] bg-[#f9fafb] group-hover:bg-[#e5e7eb] text-center font-mono text-[10px] text-[#6b7280] select-none sticky left-0 z-10">
                    {rowIdx + 1}
                  </td>
                  <For keyed={false} each={colIndices()}>
                    {(colIdx) => {
                      const coord = `${getColumnLabel(colIdx())}${rowIdx + 1}`;
                      return (
                        <SheetTableCell
                          coord={coord}
                          value={row()[colIdx()] ?? ''}
                          isSelected={selectedCoord() === coord}
                          isEditing={editingCell()?.row === rowIdx && editingCell()?.col === colIdx()}
                          isHeaderRow={rowIdx === 0}
                          onClick={() => setSelectedCoord(coord)}
                          onDblClick={() => setEditingCell({ row: rowIdx, col: colIdx() })}
                          onUpdate={(val) => updateCellValue(rowIdx, colIdx(), val)}
                          onEndEdit={() => setEditingCell(null)}
                        />
                      );
                    }}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      </div>

      {/* 底部工作表选项卡 */}
      <div class={fpTheme.sheetTabBar}>
        <span class={`text-[10px] mr-2 uppercase tracking-wider font-bold ${fpTheme.docMuted}`}>
          工作表
        </span>
        <For keyed={false} each={sheets()}>
          {(sheet, idx) => (
            <button
              type="button"
              onClick={() => setActiveSheetIndex(idx)}
              class={`h-6 px-3 rounded-t text-xs flex items-center gap-1.5 transition cursor-pointer border-0 font-medium ${
                activeSheetIndex() === idx
                  ? 'bg-white text-[var(--brand,#2563eb)] shadow font-bold'
                  : `${fpTheme.ghostBtnPlain} h-6 px-3 rounded-t`
              }`}
            >
              <span class="i-carbon-grid text-xs" />
              <span>{sheet().name}</span>
            </button>
          )}
        </For>
      </div>
    </div>
  );
};

export default SheetTableViewer;
