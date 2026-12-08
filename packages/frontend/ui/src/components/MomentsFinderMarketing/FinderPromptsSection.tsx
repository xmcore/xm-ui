/**
 * FinderPromptsSection.tsx
 * 视频号防封策略弹窗之高情商评论语料池组件
 * 遵循 docs/guides/page-modular.md 单文件 ≤ 300 行规范。
 */

import { For } from '../../utils/solidCompat';
import { Button } from '../Button';
import { Input } from '../Input';

export interface FinderPromptsSectionProps {
  prompts: string[];
  newPrompt: string;
  onNewPromptChange: (val: string) => void;
  onAddPrompt: () => void;
  onRemovePrompt: (idx: number) => void;
  onResetPrompts: () => void;
}

export function FinderPromptsSection(props: FinderPromptsSectionProps) {
  return (
    <div class="space-y-2">
      <div class="flex items-center justify-between">
        <span class="font-semibold text-[var(--text-primary)]">
          高情商评论语料池 ({props.prompts.length})
        </span>
        <Button
          variant="ghost"
          size="xs"
          icon="i-carbon-reset"
          onClick={props.onResetPrompts}
          class="text-[11px] text-[var(--brand)] hover:underline"
        >
          恢复默认语料
        </Button>
      </div>

      <div class="max-h-40 overflow-y-auto pr-1">
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
          <For keyed={false} each={props.prompts}>
            {(prompt, idx) => (
              <div 
                class="group relative flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] hover:border-[var(--brand)] hover:shadow-xs transition-all text-xs"
                title={prompt()}
              >
                <span class="truncate pr-1 text-[var(--text-primary)] select-none">
                  {prompt()}
                </span>
                <button
                  type="button"
                  onClick={() => props.onRemovePrompt(idx)}
                  class="shrink-0 text-[var(--text-muted)] hover:text-rose-500 transition-colors border-none bg-transparent cursor-pointer p-0.5 rounded hover:bg-rose-50 dark:hover:bg-[rgba(76,5,25,0.4)]"
                  title="删除此语料"
                >
                  <span class="i-carbon-trash-can text-sm block" />
                </button>
              </div>
            )}
          </For>
        </div>
      </div>

      <div class="flex items-center gap-2 pt-1">
        <div class="flex-1">
          <Input
            placeholder="输入新评论语料..."
            value={props.newPrompt}
            onInput={props.onNewPromptChange}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === 'Enter') props.onAddPrompt();
            }}
          />
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon="i-carbon-add"
          onClick={props.onAddPrompt}
          disabled={!props.newPrompt.trim()}
        >
          添加
        </Button>
      </div>
    </div>
  );
}
