import { Component, createSignal, createEffect, onCleanup, For, Show, createTrackedEffect } from 'solid-js';
import { Dialog } from './Dialog';
import { Input } from './Input';
import { Tag } from './Tag';

export interface CommandItem {
  id: string;
  title: string;
  category?: string;
  description?: string;
  hotkey?: string;
  icon?: string;
  onSelect: () => void;
}

export interface QuickCommandPaletteProps {
  open: boolean;
  onClose: () => void;
  items: CommandItem[];
  placeholder?: string;
}

/**
 * Goto Anything 快捷命令与模糊检索浮窗
 * 对标 Sublime Text Ctrl+P / Ctrl+Shift+P 体验
 * 沉淀至 @xmcore/ui 公共库
 */
export const QuickCommandPalette: Component<QuickCommandPaletteProps> = (props) => {
  const [query, setQuery] = createSignal('');
  const [selectedIndex, setSelectedIndex] = createSignal(0);

  const filteredItems = () => {
    const q = query().trim().toLowerCase();
    if (!q) return props.items.slice(0, 15);
    return props.items
      .filter((item) => {
        const titleMatch = item.title.toLowerCase().includes(q);
        const descMatch = item.description?.toLowerCase().includes(q);
        const catMatch = item.category?.toLowerCase().includes(q);
        return titleMatch || descMatch || catMatch;
      })
      .slice(0, 20);
  };

  createTrackedEffect(() => {
    query();
    setSelectedIndex(0);
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!props.open) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, filteredItems().length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const item = filteredItems()[selectedIndex()];
      if (item) {
        item.onSelect();
        props.onClose();
      }
    } else if (e.key === 'Escape') {
      props.onClose();
    }
  };

  createTrackedEffect(() => {
    if (props.open) {
      window.addEventListener('keydown', handleKeyDown);
      onCleanup(() => window.removeEventListener('keydown', handleKeyDown));
    }
  });

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      hideHeader={true}
      width="600px"
      bodyClass="p-0 overflow-hidden"
    >
      <div class="flex flex-col bg-white">
        {/* 顶部搜索框 */}
        <div class="p-3 border-b border-[#e5e7eb] flex items-center gap-2">
          <span class="i-carbon-search text-base text-[var(--brand)] shrink-0 ml-1" />
          <div class="flex-1">
            <Input
              value={query()}
              onInput={(e) => setQuery(e.target.value)}
              placeholder={props.placeholder || '输入文件名跳转，或输入 > 查看快捷命令...'}
              clearable={true}
              onClear={() => setQuery('')}
              size="sm"
              class="w-full border-none shadow-none focus:ring-0 text-sm font-mono"
            />
          </div>
          <span class="text-[10px] text-[#9ca3af] bg-[#f3f4f6] px-1.5 py-0.5 rounded font-mono">
            ESC 关闭
          </span>
        </div>

        {/* 结果列表 */}
        <div class="max-h-[360px] overflow-y-auto p-1.5 flex flex-col gap-0.5">
          <Show
            when={filteredItems().length > 0}
            fallback={
              <div class="py-8 text-center text-xs text-[#9ca3af]">
                未检索到匹配项
              </div>
            }
          >
            <For keyed={false} each={filteredItems()}>
              {(item, idx) => {
                const isSelected = () => idx === selectedIndex();
                return (
                  <div
                    class={[
                      'px-3 py-2 rounded flex items-center justify-between cursor-pointer transition-colors text-xs',
                      isSelected()
                        ? 'bg-[var(--brand-10)] text-[var(--text-primary)] font-medium'
                        : 'hover:bg-[#f9fafb] text-[var(--text-secondary,#4b5563)]',
                    ]}
                    onClick={() => {
                      item().onSelect();
                      props.onClose();
                    }}
                    onMouseEnter={() => setSelectedIndex(idx)}
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span
                        class={[
                          item().icon || 'i-carbon-document',
                          'text-sm shrink-0',
                          isSelected() ? 'text-[var(--brand)]' : 'text-[#9ca3af]',
                        ]}
                      />
                      <div class="truncate">
                        <span class="font-mono text-xs">{item().title}</span>
                        {item().description && (
                          <span class="ml-2 text-[11px] text-[#9ca3af] font-normal">
                            {item().description}
                          </span>
                        )}
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      {item().category && (
                        <Tag type="default" size="sm" class="text-[10px] py-0 px-1">
                          {item().category}
                        </Tag>
                      )}
                      {item().hotkey && (
                        <kbd class="text-[10px] font-mono bg-[#f3f4f6] text-[#6b7280] px-1.5 py-0.5 rounded border border-[#e5e7eb]">
                          {item().hotkey}
                        </kbd>
                      )}
                    </div>
                  </div>
                );
              }}
            </For>
          </Show>
        </div>

        {/* 底部按键提示 */}
        <div class="px-3 py-1.5 bg-[#f9fafb] border-t border-[#f3f4f6] flex items-center justify-between text-[11px] text-[#9ca3af] select-none font-mono">
          <div class="flex items-center gap-3">
            <span>↑↓ 切换</span>
            <span>↵ 确认</span>
          </div>
          <span>星码极速命令中枢</span>
        </div>
      </div>
    </Dialog>
  );
};
