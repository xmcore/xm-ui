import { Component, Show, For, createSignal, createMemo } from 'solid-js';
import { Input } from './Input';
import { Tabs } from './Tabs';
import { Button } from './Button';
import { IconButton } from './IconButton';
import { Image } from './Image';
import { Empty } from './Empty';

export interface StickerItem {
  id: string;
  url: string;
  label?: string;
}

export interface EmojiStickerPickerProps {
  stickers?: StickerItem[];
  onSelectEmoji?: (emoji: string) => void;
  onSelectSticker?: (sticker: StickerItem) => void;
  onAddSticker?: () => void;
  onRemoveSticker?: (id: string) => void;
  class?: string;
}

const DEFAULT_EMOJIS = [
  '😀', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂',
  '😉', '😌', '😍', '🥰', '😘', '😋', '😛', '😜', '🤪', '🤨',
  '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟',
  '😕', '🙁', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤',
  '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰',
  '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄',
  '👍', '👎', '👏', '🙌', '🙏', '🤝', '💪', '🎉', '🔥', '❤️',
  '💔', '✨', '🌟', '☕', '🍀', '🎁', '💰', '✅', '⚡', '🚀',
];

export const EmojiStickerPicker: Component<EmojiStickerPickerProps> = (props) => {
  const [activeTab, setActiveTab] = createSignal<'emoji' | 'sticker'>('emoji');
  const [keyword, setKeyword] = createSignal('');

  const filteredStickers = createMemo(() => {
    const list = props.stickers || [];
    const q = keyword().trim().toLowerCase();
    if (!q) return list;
    return list.filter((s) => (s.label || '').toLowerCase().includes(q));
  });

  return (
    <div class={['w-[320px] flex flex-col bg-white rounded-lg', props.class || ''].join(' ')}>
      <div class="px-2 pt-2 pb-1.5 border-b border-slate-100 flex items-center justify-between gap-2">
        <Tabs
          activeKey={activeTab()}
          onChange={(k) => setActiveTab(k as 'emoji' | 'sticker')}
          items={[
            { key: 'emoji', label: '经典表情' },
            { key: 'sticker', label: '收藏表情' },
          ]}
          size="sm"
        />
        <Show when={activeTab() === 'sticker' && !!props.onAddSticker}>
          <Button size="sm" variant="ghost" onClick={() => props.onAddSticker?.()}>
            <span class="i-carbon-add mr-1" />添加
          </Button>
        </Show>
      </div>

      <Show when={activeTab() === 'sticker'}>
        <div class="px-2 pt-2">
          <Input
            size="sm"
            value={keyword()}
            onInput={(v) => setKeyword(v)}
            placeholder="搜索收藏表情..."
            prefixIcon="i-carbon-search"
            clearable={true}
            pasteable={false}
          />
        </div>
      </Show>

      <div class="h-[220px] overflow-y-auto p-2">
        <Show
          when={activeTab() === 'emoji'}
          fallback={
            <Show
              when={filteredStickers().length > 0}
              fallback={<Empty compact={true} description="暂无收藏表情" />}
            >
              <div class="grid grid-cols-4 gap-2">
                <For each={filteredStickers()} keyed={(s) => s.id}>
                  {(s) => (
                    <div class="relative group/stk rounded-md border border-slate-100 hover:border-[var(--brand)] p-1 cursor-pointer bg-[rgba(248,250,252,0.6)]">
                      <div onClick={() => props.onSelectSticker?.(s())}>
                        <Image src={s().url} alt={s().label || '表情'} class="w-full h-14 object-contain rounded" />
                      </div>
                      <Show when={!!props.onRemoveSticker}>
                        <div class="absolute -top-1.5 -right-1.5 opacity-0 group-hover/stk:opacity-100 transition-opacity">
                          <IconButton
                            icon="i-carbon-close"
                            size="xs"
                            variant="solid"
                            confirmTitle="移除该收藏表情？"
                            confirmOkVariant="danger"
                            onConfirm={() => props.onRemoveSticker?.(s().id)}
                          />
                        </div>
                      </Show>
                    </div>
                  )}
                </For>
              </div>
            </Show>
          }
        >
          <div class="grid grid-cols-8 gap-1">
            <For each={DEFAULT_EMOJIS} keyed={false}>
              {(item) => (
                <Button
                  size="sm"
                  variant="ghost"
                  class="!px-0 !py-1 !h-8 text-[18px] leading-none hover:bg-[var(--brand-10)]"
                  onClick={() => props.onSelectEmoji?.(item())}
                >
                  {item()}
                </Button>
              )}
            </For>
          </div>
        </Show>
      </div>
    </div>
  );
};
