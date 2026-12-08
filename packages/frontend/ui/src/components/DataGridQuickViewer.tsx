import { Component, createSignal, For, Show } from 'solid-js';
import { Button } from './Button';
import { Input } from './Input';
import { Tag } from './Tag';

export interface DataGridQuickViewerProps {
  rawText: string;
  delimiter?: string;
  class?: string;
  onUpdateText?: (newText: string) => void;
}

/**
 * CSV / TSV 数据表格快速透视视图组件
 * 沉淀至 @xmcore/ui 公共库，解决数据/财务/分析行业痛点
 */
export const DataGridQuickViewer: Component<DataGridQuickViewerProps> = (props) => {
  const [filterQuery, setFilterQuery] = createSignal('');
  const [activeDelimiter, setActiveDelimiter] = createSignal(props.delimiter || ',');

  const parsedData = () => {
    const text = props.rawText.trim();
    if (!text) return { headers: [] as string[], rows: [] as string[][] };

    const delim = activeDelimiter();
    const lines = text.split('\n').filter((l) => l.trim().length > 0);
    if (lines.length === 0) return { headers: [], rows: [] };

    const headers = lines[0].split(delim).map((s) => s.trim().replace(/^["']|["']$/g, ''));
    const rows = lines.slice(1).map((line) =>
      line.split(delim).map((s) => s.trim().replace(/^["']|["']$/g, ''))
    );

    return { headers, rows };
  };

  const filteredRows = () => {
    const { rows } = parsedData();
    const q = filterQuery().trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(q)));
  };

  return (
    <div class={['flex flex-col border border-[#e5e7eb] rounded-lg bg-white overflow-hidden text-xs', props.class]}>
      {/* 顶栏控制 */}
      <div class="h-10 px-3 bg-[#f9fafb] border-b border-[#e5e7eb] flex items-center justify-between shrink-0 gap-3">
        <div class="flex items-center gap-2">
          <span class="i-carbon-table text-base text-[var(--brand)]" />
          <span class="font-semibold text-[var(--text-primary)]">表格透视视图</span>
          <Tag type="brand" size="sm" class="py-0 px-1.5">
            {parsedData().rows.length} 行 × {parsedData().headers.length} 列
          </Tag>
        </div>

        {/* 分隔符切换与搜索 */}
        <div class="flex items-center gap-2">
          <div class="flex items-center bg-[#f3f4f6] rounded p-0.5 border border-[#e5e7eb]">
            <Button
              size="sm"
              variant={activeDelimiter() === ',' ? 'primary' : 'ghost'}
              class="px-2 py-0.5 text-[11px] h-6"
              onClick={() => setActiveDelimiter(',')}
            >
              CSV (逗号)
            </Button>
            <Button
              size="sm"
              variant={activeDelimiter() === '\t' ? 'primary' : 'ghost'}
              class="px-2 py-0.5 text-[11px] h-6"
              onClick={() => setActiveDelimiter('\t')}
            >
              TSV (制表符)
            </Button>
            <Button
              size="sm"
              variant={activeDelimiter() === '|' ? 'primary' : 'ghost'}
              class="px-2 py-0.5 text-[11px] h-6"
              onClick={() => setActiveDelimiter('|')}
            >
              竖线 (|)
            </Button>
          </div>

          <div class="w-48">
            <Input
              value={filterQuery()}
              onInput={(e) => setFilterQuery(e.target.value)}
              placeholder="表格行快速过滤..."
              size="sm"
              clearable={true}
              onClear={() => setFilterQuery('')}
              prefixIcon="i-carbon-search"
            />
          </div>
        </div>
      </div>

      {/* 表格主体滚动区 */}
      <div class="overflow-auto flex-1 max-h-[500px]">
        <table class="w-full text-left border-collapse font-mono">
          <thead class="bg-[#f3f4f6] text-[#4b5563] sticky top-0 border-b border-[#e5e7eb] select-none">
            <tr>
              <th class="w-12 px-2 py-1.5 text-center text-[#9ca3af] font-normal border-r border-[#e5e7eb]">#</th>
              <For keyed={false} each={parsedData().headers}>
                {(h, idx) => (
                  <th class="px-3 py-1.5 font-semibold border-r border-[#e5e7eb] last:border-r-0 truncate max-w-[200px]">
                    <div class="flex items-center justify-between">
                      <span class="truncate">{h || `列 ${idx + 1}`}</span>
                      <span class="i-carbon-filter text-[10px] text-[#9ca3af] ml-1" />
                    </div>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#f3f4f6]">
            <Show
              when={filteredRows().length > 0}
              fallback={
                <tr>
                  <td
                    colspan={parsedData().headers.length + 1}
                    class="py-8 text-center text-xs text-[#9ca3af]"
                  >
                    暂无匹配数据
                  </td>
                </tr>
              }
            >
              <For keyed={false} each={filteredRows()}>
                {(row, rIdx) => (
                  <tr class="hover:bg-[#f9fafb] transition-colors">
                    <td class="w-12 px-2 py-1 text-center text-[#9ca3af] select-none border-r border-[#f3f4f6]">
                      {rIdx + 1}
                    </td>
                    <For keyed={false} each={parsedData().headers}>
                      {(_, cIdx) => (
                        <td class="px-3 py-1 border-r border-[#f3f4f6] last:border-r-0 truncate max-w-[200px] text-[#374151]">
                          {row()[cIdx] ?? ''}
                        </td>
                      )}
                    </For>
                  </tr>
                )}
              </For>
            </Show>
          </tbody>
        </table>
      </div>
    </div>
  );
};
