import { Component, For, Show, createSignal, createMemo } from 'solid-js';
import { Empty } from '../Empty';
import { Sticky } from '../StickyTop';
import { WechatSessionRow } from './WechatSessionRow';
import { WechatPinnedFoldBar } from './WechatPinnedFoldBar';
import type { WechatSessionItem, WechatSessionListProps } from './types';

function readFolded(key?: string, fallback = true): boolean {
  if (!key || typeof localStorage === 'undefined') return fallback;
  try {
    const v = localStorage.getItem(key);
    if (v === '0') return false;
    if (v === '1') return true;
  } catch { /* ignore */ }
  return fallback;
}

/** 微信会话列表侧栏：全生态统一零件，禁止业务仓再手写会话行 */
export const WechatSessionList: Component<WechatSessionListProps> = (props) => {
  const storageKey = () => props.pinnedFoldStorageKey || 'xm_wechat_pinned_fold';
  const threshold = () =>
    typeof props.pinnedFoldThreshold === 'number' ? props.pinnedFoldThreshold : 3;

  const [folded, setFolded] = createSignal(readFolded(storageKey(), true));

  const sessions = (): WechatSessionItem[] => {
    const m = props.sessions;
    if (typeof m === 'function') {
      try {
        return (m as () => WechatSessionItem[])() || [];
      } catch {
        return [];
      }
    }
    return Array.isArray(m) ? m : [];
  };

  const partitioned = createMemo(() => {
    const all = sessions();
    const pinned = all.filter((s) => !!s.isPinned);
    const normal = all.filter((s) => !s.isPinned);
    return { pinned, normal };
  });

  const visiblePinned = createMemo(() => {
    const { pinned } = partitioned();
    const cap = threshold();
    if (!folded() || pinned.length <= cap) return pinned;
    return pinned.slice(0, Math.max(0, cap));
  });

  const showFoldBar = createMemo(() => {
    const { pinned } = partitioned();
    return pinned.length > threshold();
  });

  const foldedCount = createMemo(() => {
    const { pinned } = partitioned();
    return Math.max(0, pinned.length - visiblePinned().length);
  });

  const toggleFold = () => {
    const next = !folded();
    setFolded(next);
    try {
      localStorage.setItem(storageKey(), next ? '1' : '0');
    } catch { /* ignore */ }
  };

  const activeId = () => {
    const a = props.activeId;
    return typeof a === 'function' ? (a as () => string | null)() : a ?? null;
  };

  const loading = () =>
    typeof props.loading === 'function' ? (props.loading as () => boolean)() : !!props.loading;
  const hasMore = () =>
    typeof props.hasMore === 'function' ? (props.hasMore as () => boolean)() : !!props.hasMore;
  const loadingMore = () =>
    typeof props.loadingMore === 'function' ? (props.loadingMore as () => boolean)() : !!props.loadingMore;

  const onScroll = (e: Event) => {
    if (!hasMore() || loadingMore() || !props.onLoadMore) return;
    const el = e.currentTarget as HTMLElement;
    if (el.scrollHeight - el.scrollTop - el.clientHeight <= 48) props.onLoadMore();
  };

  const renderRow = (item: WechatSessionItem) => (
    <WechatSessionRow
      item={item}
      active={!!activeId() && String(activeId()) === String(item.id)}
      onSelect={props.onSelect}
      resolveAvatar={props.resolveAvatar}
    />
  );

  return (
    <div
      class={[
        'flex flex-col min-h-0 h-full w-full bg-[#f7f7f7]',
        props.class || '',
      ].join(' ')}
    >
      <Show when={props.header}>
        <div class="shrink-0 border-b border-[#e7e7e7] bg-[#f7f7f7]">{props.header}</div>
      </Show>

      <div class="flex-1 min-h-0 overflow-y-auto" onScroll={onScroll}>
        <Show
          when={!loading() || sessions().length > 0}
          fallback={
            <div class="py-10 flex justify-center">
              <Empty compact icon="i-carbon-circle-dash animate-spin" description="正在加载会话..." />
            </div>
          }
        >
          <Show
            when={sessions().length > 0}
            fallback={
              <div class="py-10 flex justify-center">
                <Empty
                  compact
                  icon="i-carbon-chat-off"
                  description={props.emptyText || '暂无会话'}
                  subtitle={props.emptySubtitle}
                />
              </div>
            }
          >
            {/* 置顶区作为 sticky 包含块：展开后折叠条 edge=bottom 吸在列表视口底部 */}
            <div class="relative">
              <For each={visiblePinned()} keyed={(s) => `p:${s.id}`}>
                {(item) => renderRow(item)}
              </For>
              <Show when={showFoldBar()}>
                <Show
                  when={!folded()}
                  fallback={
                    <WechatPinnedFoldBar
                      collapsed={folded()}
                      foldedCount={foldedCount()}
                      onToggle={toggleFold}
                    />
                  }
                >
                  <Sticky edge="bottom" offset="0px" effect="plain" zIndex={12} class="bg-[#ededed]">
                    <WechatPinnedFoldBar
                      collapsed={folded()}
                      foldedCount={foldedCount()}
                      onToggle={toggleFold}
                    />
                  </Sticky>
                </Show>
              </Show>
            </div>
            <For each={partitioned().normal} keyed={(s) => `n:${s.id}`}>
              {(item) => renderRow(item)}
            </For>
            <Show when={loadingMore()}>
              <div class="py-2 text-center text-[10px] text-[#b2b2b2]">加载中…</div>
            </Show>
            <Show when={!hasMore() && sessions().length > 0}>
              <div class="py-2 text-center text-[10px] text-[#b2b2b2]">没有更多了</div>
            </Show>
          </Show>
        </Show>
      </div>

      <Show when={props.footer}>
        <div class="shrink-0 border-t border-[#e7e7e7] bg-[#f7f7f7]">{props.footer}</div>
      </Show>
    </div>
  );
};
