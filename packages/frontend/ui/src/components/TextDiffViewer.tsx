import { Component, createSignal, For, Show } from 'solid-js';
import { Button } from './Button';
import { Tag } from './Tag';

export interface DiffRow {
  kind: 'equal' | 'added' | 'deleted' | 'modified';
  leftLineNo?: number;
  rightLineNo?: number;
  leftText?: string;
  rightText?: string;
}

export interface TextDiffViewerProps {
  originalText: string;
  modifiedText: string;
  originalTitle?: string;
  modifiedTitle?: string;
  class?: string;
  onApplyRightToLeft?: () => void;
}

/**
 * 生产级双栏/行级文本对比查看器
 * 沉淀至 @xmcore/ui 公共库
 */
export const TextDiffViewer: Component<TextDiffViewerProps> = (props) => {
  const [viewMode, setViewMode] = createSignal<'split' | 'unified'>('split');

  const diffRows = (): DiffRow[] => {
    const origLines = props.originalText.split('\n');
    const modLines = props.modifiedText.split('\n');
    const max = Math.max(origLines.length, modLines.length);
    const rows: DiffRow[] = [];

    for (let i = 0; i < max; i++) {
      const left = origLines[i];
      const right = modLines[i];

      if (left !== undefined && right !== undefined) {
        if (left === right) {
          rows.push({
            kind: 'equal',
            leftLineNo: i + 1,
            rightLineNo: i + 1,
            leftText: left,
            rightText: right,
          });
        } else {
          rows.push({
            kind: 'modified',
            leftLineNo: i + 1,
            rightLineNo: i + 1,
            leftText: left,
            rightText: right,
          });
        }
      } else if (left !== undefined) {
        rows.push({
          kind: 'deleted',
          leftLineNo: i + 1,
          leftText: left,
        });
      } else if (right !== undefined) {
        rows.push({
          kind: 'added',
          rightLineNo: i + 1,
          rightText: right,
        });
      }
    }

    return rows;
  };

  const stats = () => {
    const rows = diffRows();
    let add = 0;
    let del = 0;
    let mod = 0;
    for (const r of rows) {
      if (r.kind === 'added') add++;
      else if (r.kind === 'deleted') del++;
      else if (r.kind === 'modified') mod++;
    }
    return { add, del, mod, total: rows.length };
  };

  return (
    <div class={['flex flex-col border border-[#e5e7eb] rounded-lg bg-white overflow-hidden text-xs font-mono', props.class]}>
      {/* 顶栏操作区 */}
      <div class="h-9 px-4 bg-[#f9fafb] border-b border-[#e5e7eb] flex items-center justify-between shrink-0">
        <div class="flex items-center gap-2">
          <span class="i-carbon-compare text-base text-[var(--brand)]" />
          <span class="font-semibold text-[var(--text-primary)]">文本差异对比</span>
          <div class="flex items-center gap-1.5 ml-2 text-[11px]">
            <Tag type="success" size="sm">+{stats().add} 新增</Tag>
            <Tag type="danger" size="sm">-{stats().del} 删除</Tag>
            <Tag type="brand" size="sm">~{stats().mod} 修改</Tag>
          </div>
        </div>

        <div class="flex items-center gap-2">
          <Button
            size="sm"
            variant={viewMode() === 'split' ? 'primary' : 'ghost'}
            onClick={() => setViewMode('split')}
          >
            双栏对照
          </Button>
          <Button
            size="sm"
            variant={viewMode() === 'unified' ? 'primary' : 'ghost'}
            onClick={() => setViewMode('unified')}
          >
            单栏混合
          </Button>
          {props.onApplyRightToLeft && (
            <Button size="sm" variant="secondary" onClick={props.onApplyRightToLeft}>
              应用右侧到左侧
            </Button>
          )}
        </div>
      </div>

      {/* 列头 */}
      <Show when={viewMode() === 'split'}>
        <div class="grid grid-cols-2 bg-[#f3f4f6] text-[#6b7280] font-semibold border-b border-[#e5e7eb] py-1 px-2">
          <div class="px-2 truncate">{props.originalTitle || '原始文本 (Original)'}</div>
          <div class="px-2 truncate border-l border-[#e5e7eb]">{props.modifiedTitle || '修改文本 (Modified)'}</div>
        </div>
      </Show>

      {/* 差异内容滚动区 */}
      <div class="overflow-auto flex-1 min-h-[240px] max-h-[500px]">
        <For keyed={false} each={diffRows()}>
          {(row) => {
            const isMod = row().kind === 'modified';
            const isAdd = row().kind === 'added';
            const isDel = row().kind === 'deleted';

            if (viewMode() === 'split') {
              return (
                <div class="grid grid-cols-2 border-b border-[#f3f4f6] hover:bg-[#fafafa]">
                  {/* 左侧 */}
                  <div
                    class={[
                      'flex items-start px-2 py-0.5 min-w-0',
                      isDel ? 'bg-[rgba(239,68,68,0.08)] text-[#991b1b]' : isMod ? 'bg-[var(--brand-10)] text-[var(--brand)]' : 'text-[#374151]',
                    ]}
                  >
                    <span class="w-8 shrink-0 text-[#9ca3af] select-none text-right pr-2">
                      {row().leftLineNo ?? ''}
                    </span>
                    <pre class="flex-1 whitespace-pre-wrap break-all select-text font-inherit m-0">
                      {row().leftText ?? ''}
                    </pre>
                  </div>

                  {/* 右侧 */}
                  <div
                    class={[
                      'flex items-start px-2 py-0.5 min-w-0 border-l border-[#e5e7eb]',
                      isAdd ? 'bg-[rgba(34,197,94,0.1)] text-[#166534]' : isMod ? 'bg-[var(--brand-10)] text-[var(--brand)]' : 'text-[#374151]',
                    ]}
                  >
                    <span class="w-8 shrink-0 text-[#9ca3af] select-none text-right pr-2">
                      {row().rightLineNo ?? ''}
                    </span>
                    <pre class="flex-1 whitespace-pre-wrap break-all select-text font-inherit m-0">
                      {row().rightText ?? ''}
                    </pre>
                  </div>
                </div>
              );
            }

            // 单栏混合视图
            return (
              <div class="flex flex-col border-b border-[#f3f4f6]">
                {row().leftText !== undefined && (isDel || isMod) && (
                  <div class={`flex items-start px-3 py-0.5 ${isMod ? 'bg-[var(--brand-10)] text-[var(--brand)]' : 'bg-[rgba(239,68,68,0.1)] text-[#991b1b]'}`}>
                    <span class="w-8 text-[#9ca3af] select-none text-right pr-2">{row().leftLineNo}</span>
                    <span class={`w-4 select-none text-center ${isMod ? 'text-[var(--brand)]' : 'text-[#ef4444]'}`}>-</span>
                    <pre class="flex-1 whitespace-pre-wrap break-all select-text font-inherit m-0">{row().leftText}</pre>
                  </div>
                )}
                {row().rightText !== undefined && (isAdd || isMod) && (
                  <div class={`flex items-start px-3 py-0.5 ${isMod ? 'bg-[var(--brand-10)] text-[var(--brand)]' : 'bg-[rgba(34,197,94,0.12)] text-[#166534]'}`}>
                    <span class="w-8 text-[#9ca3af] select-none text-right pr-2">{row().rightLineNo}</span>
                    <span class={`w-4 select-none text-center ${isMod ? 'text-[var(--brand)]' : 'text-[#22c55e]'}`}>+</span>
                    <pre class="flex-1 whitespace-pre-wrap break-all select-text font-inherit m-0">{row().rightText}</pre>
                  </div>
                )}
                {row().kind === 'equal' && (
                  <div class="flex items-start px-3 py-0.5 text-[#4b5563]">
                    <span class="w-8 text-[#9ca3af] select-none text-right pr-2">{row().leftLineNo}</span>
                    <span class="w-4 select-none text-center text-[#9ca3af]">&nbsp;</span>
                    <pre class="flex-1 whitespace-pre-wrap break-all select-text font-inherit m-0">{row().leftText}</pre>
                  </div>
                )}
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
};
