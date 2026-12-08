import { createSignal, createMemo, For, Show, Component } from 'solid-js';
import { Button } from '../Button';
import { Empty } from '../Empty';
import type { NotificationItem, NotificationCenterProps, NotificationCategory } from './types';

const CATEGORY_TABS: { id: NotificationCategory; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'alert', label: '告警' },
  { id: 'log', label: '日志' },
  { id: 'business', label: '业务' },
  { id: 'system', label: '系统' },
];

function getCategoryStyle(category: string, severity?: string) {
  if (severity === 'critical' || severity === 'error' || category === 'alert') {
    return {
      icon: 'i-carbon-warning-filled text-red-500',
      bg: 'bg-red-50 border-red-100',
      label: '告警',
    };
  }
  if (category === 'log') {
    return {
      icon: 'i-carbon-document text-amber-500',
      bg: 'bg-amber-50 border-amber-100',
      label: '日志',
    };
  }
  if (category === 'business') {
    return {
      icon: 'i-carbon-chart-line text-[var(--brand)]',
      bg: 'bg-[var(--brand-10)] border-[rgba(var(--brand-rgb),0.1)]',
      label: '业务',
    };
  }
  return {
    icon: 'i-carbon-notification text-blue-500',
    bg: 'bg-blue-50 border-blue-100',
    label: '系统',
  };
}

function formatDate(isoStr?: string): string {
  if (!isoStr) return '';
  try {
    const d = new Date(isoStr);
    const now = new Date();
    const diff = (now.getTime() - d.getTime()) / 1000;
    if (diff < 60) return '刚刚';
    if (diff < 3600) return `${Math.floor(diff / 60)}分钟前`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}小时前`;
    return `${d.getMonth() + 1}-${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  } catch {
    return isoStr;
  }
}

export const NotificationCenter: Component<NotificationCenterProps> = (props) => {
  const [internalCat, setInternalCat] = createSignal<string>('all');
  const [expandedId, setExpandedId] = createSignal<string | null>(null);

  const currentCategory = () => props.activeCategory || internalCat();

  const handleTabChange = (cat: string) => {
    setInternalCat(cat);
    props.onCategoryChange?.(cat);
  };

  const filteredItems = createMemo(() => {
    const cat = currentCategory();
    const list = props.messages || [];
    if (cat === 'all') return list;
    return list.filter((m) => m.category === cat);
  });

  const unreadCount = createMemo(() => {
    return (props.messages || []).filter((m) => !m.is_read).length;
  });

  return (
    <div class="flex flex-col w-full h-full bg-[#ffffff] text-left select-none overflow-hidden rounded-xl border border-gray-100 shadow-sm">
      {/* 头部操作区 */}
      <Show when={props.showHeader !== false}>
        <div class="flex items-center justify-between px-3.5 py-2.5 bg-[#f9fafb] border-b border-gray-100">
          <div class="flex items-center gap-2">
            <span class="text-xs font-bold text-gray-800">消息通知</span>
            <Show when={unreadCount() > 0}>
              <span class="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[var(--brand-10)] text-[var(--brand)] border border-[rgba(var(--brand-rgb),0.2)]">
                {unreadCount()} 未读
              </span>
            </Show>
          </div>
          <div class="flex items-center gap-1.5">
            <Show when={unreadCount() > 0 && Boolean(props.onMarkAllRead)}>
              <Button
                variant="ghost"
                size="xs"
                class="!text-[11px] !px-2 !py-0.5 !text-gray-500 hover:!text-[var(--brand)]"
                onClick={() => props.onMarkAllRead?.()}
              >
                全部已读
              </Button>
            </Show>
            <Show when={(props.messages || []).length > 0 && Boolean(props.onArchiveAll)}>
              <Button
                variant="ghost"
                size="xs"
                class="!text-[11px] !px-2 !py-0.5 !text-gray-400 hover:!text-red-500"
                confirmTitle="确定清空全部消息吗？"
                confirmOkVariant="danger"
                onConfirm={() => props.onArchiveAll?.()}
              >
                清空
              </Button>
            </Show>
          </div>
        </div>
      </Show>

      {/* 分类标签栏 */}
      <div class="flex items-center gap-1 px-3 py-2 bg-[#f9fafb]/50 border-b border-gray-100 text-[11px]">
        <For each={CATEGORY_TABS} keyed={(t) => t.id}>
          {(tab) => {
            const active = () => currentCategory() === tab.id;
            return (
              <Button
                variant={active() ? 'primary' : 'ghost'}
                size="xs"
                class={[
                  '!text-[11px] !py-0.5 !px-2.5 rounded-md font-medium transition-colors',
                  active() ? '!text-white font-bold' : '!text-gray-600 hover:!text-gray-900',
                ]}
                onClick={() => handleTabChange(tab.id)}
              >
                {tab.label}
              </Button>
            );
          }}
        </For>
      </div>

      {/* 消息主体滚动区 */}
      <div
        class="flex-1 overflow-y-auto min-h-[160px] max-h-[380px] divide-y divide-gray-50"
        style={{ 'max-height': props.maxHeight || '380px' }}
      >
        <Show when={Boolean(props.loading)}>
          <div class="flex flex-col items-center justify-center py-10 gap-2 text-gray-400">
            <div class="w-5 h-5 border-2 border-[var(--brand-20)] border-t-[var(--brand)] rounded-full animate-spin" />
            <span class="text-xs">加载消息中...</span>
          </div>
        </Show>

        <Show when={!props.loading && filteredItems().length === 0}>
          <div class="py-10">
            <Empty description={props.emptyText || '暂无相关消息通知'} />
          </div>
        </Show>

        <Show when={!props.loading && filteredItems().length > 0}>
          <For each={filteredItems()} keyed={(m) => m.id}>
            {(item) => {
              const style = () => getCategoryStyle(item.category, item.severity);
              const isExpanded = () => expandedId() === item.id;
              const toggleExpand = () => setExpandedId(isExpanded() ? null : item.id);

              return (
                <div
                  class={[
                    'p-3 transition-colors text-left flex items-start gap-2.5 hover:bg-[#f9fafb] cursor-pointer group relative',
                    item.is_read ? 'opacity-85' : 'bg-white',
                  ]}
                  onClick={() => {
                    props.onItemClick?.(item);
                    if (!item.is_read) props.onMarkRead?.(item.id);
                  }}
                >
                  {/* 未读点 */}
                  <Show when={!item.is_read}>
                    <div class="w-1.5 h-1.5 rounded-full bg-[var(--brand)] shrink-0 mt-2" />
                  </Show>

                  {/* 图标徽标 */}
                  <div
                    class={[
                      'w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border mt-0.5',
                      style().bg,
                    ]}
                  >
                    <span class={['w-4 h-4 text-xs', style().icon]} />
                  </div>

                  {/* 内容 */}
                  <div class="flex-1 min-w-0 pr-1">
                    <div class="flex items-center justify-between gap-1 mb-0.5">
                      <div class="flex items-center gap-1.5 min-w-0">
                        <span
                          class={[
                            'text-xs truncate',
                            item.is_read ? 'text-gray-700 font-medium' : 'text-gray-900 font-bold',
                          ]}
                        >
                          {item.title}
                        </span>
                        <Show when={Boolean(item.app_key)}>
                          <span class="px-1 py-0.2 text-[9px] rounded bg-gray-100 text-gray-500 font-mono">
                            {item.app_key}
                          </span>
                        </Show>
                      </div>
                      <span class="text-[10px] text-gray-400 font-mono shrink-0">
                        {formatDate(item.created_at)}
                      </span>
                    </div>

                    <div
                      class={[
                        'text-[11px] text-gray-500 leading-relaxed whitespace-pre-wrap',
                        !isExpanded() && 'line-clamp-2',
                      ]}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleExpand();
                      }}
                    >
                      {item.body}
                    </div>

                    <div class="flex items-center justify-between mt-1 text-[10px] text-gray-400">
                      <span class="font-mono">{style().label}</span>
                      <div class="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Show when={!item.is_read && Boolean(props.onMarkRead)}>
                          <Button
                            variant="ghost"
                            size="xs"
                            class="!p-0.5 !text-gray-400 hover:!text-[var(--brand)]"
                            onClick={(e: MouseEvent) => {
                              e.stopPropagation();
                              props.onMarkRead?.(item.id);
                            }}
                          >
                            已读
                          </Button>
                        </Show>
                        <Show when={Boolean(props.onArchive)}>
                          <Button
                            variant="ghost"
                            size="xs"
                            class="!p-0.5 !text-gray-400 hover:!text-red-500"
                            confirmTitle="确认清除此消息？"
                            confirmOkVariant="danger"
                            onConfirm={() => props.onArchive?.(item.id)}
                          >
                            删除
                          </Button>
                        </Show>
                      </div>
                    </div>
                  </div>
                </div>
              );
            }}
          </For>
        </Show>
      </div>
    </div>
  );
};
