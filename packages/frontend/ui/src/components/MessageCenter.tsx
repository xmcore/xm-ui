/* eslint-disable @typescript-eslint/no-namespace */
import { createSignal, createMemo, onSettled, Component, For, Show } from '../utils/solidCompat';
import { clickOutside } from '../directives/clickOutside';
import { Badge } from './Badge';
import { Button } from './Button';
import { Tooltip } from './Tooltip';
import {
  messageApi, playNotificationSound, isDndActive, MessageItem, SoundType,
  formatMessageRichText, connectMessageSSE, formatMessageDate, getCategoryIconAndBg, filterMessages,
} from './MessageCenterUtils';
declare module "solid-js" { namespace JSX { interface Directives { clickOutside: () => void; } } }

export const MessageBell: Component<{ onNavigate?: (url: string) => void }> = (props) => {
  const [unreadCount, setUnreadCount] = createSignal(0);
  const [messages, setMessages] = createSignal<MessageItem[]>([]);
  const [isOpen, setIsOpen] = createSignal(false);
  const [loading, setLoading] = createSignal(false);
  const [isFlashing, setIsFlashing] = createSignal(false);
  const [expandedId, setExpandedId] = createSignal<string | null>(null);

  const [activeTab, setActiveTab] = createSignal<'all' | 'alert' | 'moments' | 'chat' | 'system'>('all');
  const filteredMessages = () => filterMessages(messages(), activeTab());

  let sseConnection: { abort: () => void } | null = null, reconnectTimeout: any = null, playedFirstUnreadSound = false, pollTimer: any = null;

  const startShortPolling = () => {
    if (pollTimer) clearInterval(pollTimer);
    let retryCount = 0;
    pollTimer = setInterval(() => {
      if (unreadCount() > 0 || retryCount >= 5) {
        clearInterval(pollTimer);
        pollTimer = null;
      } else {
        fetchUnread();
        retryCount++;
      }
    }, 3000);
  };

  const fetchUnread = () => {
    messageApi.get<{ total?: number; unread_total?: number }>('messages/unread')
      .then(res => {
        if (!res) return;
        const total = typeof res.total === 'number' ? res.total : res.unread_total;
        if (typeof total === 'number') {
          setUnreadCount(total);
          if (total > 0 && !playedFirstUnreadSound) {
            playedFirstUnreadSound = true;
            if (!isDndActive()) playNotificationSound((localStorage.getItem('xm_message_sound_type') as SoundType) || 'default');
          }
        }
      }).catch(() => {});
  };

  const fetchMessages = () => {
    setLoading(true);
    messageApi.get<{ items: MessageItem[] }>('messages')
      .then(res => res?.items && setMessages(res.items.slice(0, 30)))
      .catch(e => console.warn(e))
      .finally(() => setLoading(false));
  };

  const markAsRead = (id: string, actionUrl?: string) => {
    messageApi.post(`messages/read/${id}`).then(() => {
      setMessages(prev => prev.map(m => m.id === id ? { ...m, is_read: true } : m));
      fetchUnread();
      if (actionUrl) {
        if (props.onNavigate) props.onNavigate(actionUrl);
        else window.open(actionUrl, '_blank');
        setIsOpen(false);
      }
    }).catch(e => console.error(e));
  };

  const markAllRead = () => messageApi.post('messages/read-all', { source: null }).then(() => { setMessages(prev => prev.map(m => ({ ...m, is_read: true }))); setUnreadCount(0); }).catch(e => console.error(e));
  const archiveMessage = (id: string) => messageApi.post(`messages/archive/${id}`).then(() => { setMessages(prev => prev.filter(m => m.id !== id)); fetchUnread(); }).catch(e => console.error(e));
  const archiveAllMessages = () => messageApi.post('messages/archive-all').then(() => { setMessages([]); setUnreadCount(0); }).catch(e => console.error(e));

  const handleSSEEvent = (event: any) => {
    if (event.type === 'new_message') {
      setUnreadCount(typeof event.unread_total === 'number' ? event.unread_total : prev => prev + 1);
      if (event.message) setMessages(prev => [event.message, ...prev].slice(0, 30));
      setIsFlashing(true);
      if (!isDndActive()) playNotificationSound((localStorage.getItem('xm_message_sound_type') as SoundType) || 'default');
    } else if (event.type === 'read' || event.type === 'deleted') {
      if (typeof event.unread_total === 'number') setUnreadCount(event.unread_total);
      fetchMessages();
    }
  };

  const connectSSE = () => {
    if (sseConnection) sseConnection.abort();
    const token = localStorage.getItem('xm_access_token');
    if (!token) return;
    sseConnection = connectMessageSSE((data) => handleSSEEvent(data), (err) => {
      const isAuthErr = err?.message?.includes('auth error') || err?.message?.includes('401') || err?.message?.includes('403');
      if (isAuthErr) return;
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      reconnectTimeout = setTimeout(connectSSE, 5000);
    });
  };

  const toggleDropdown = () => {
    const nextState = !isOpen();
    setIsOpen(nextState);
    if (nextState) { setIsFlashing(false); fetchMessages(); fetchUnread(); }
  };

  const handleItemClick = (item: MessageItem) => {
    if (!item.is_read) markAsRead(item.id);
    setExpandedId(expandedId() === item.id ? null : item.id);
  };

  onSettled(() => {
    const initialTimer = setTimeout(() => { fetchUnread(); connectSSE(); }, 1500);
    startShortPolling();

    const handleRefresh = (evt?: Event) => {
      const detail = (evt as CustomEvent)?.detail;
      if (detail?.flash) {
        setIsFlashing(true);
        if (!isDndActive()) playNotificationSound((localStorage.getItem('xm_message_sound_type') as SoundType) || 'default');
      }
      fetchUnread();
      fetchMessages();
    };
    const handleReconnected = () => {
      playedFirstUnreadSound = false;
      fetchUnread();
      connectSSE();
      startShortPolling();
    };

    window.addEventListener('xm-message:refresh', handleRefresh);
    window.addEventListener('xmcore-user:login', handleReconnected);

    return () => {
      clearTimeout(initialTimer);
      if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (sseConnection) sseConnection.abort();
      window.removeEventListener('xm-message:refresh', handleRefresh);
      window.removeEventListener('xmcore-user:login', handleReconnected);
    };
  });

  return (
    <div class="relative inline-block text-left pywebview-no-drag" ref={clickOutside(() => { setIsOpen(false); setExpandedId(null); })}>
      <style>{`@keyframes bell-ring { 0%, 50%, 100% { transform: rotate(0); } 10% { transform: rotate(15deg); } 20% { transform: rotate(-10deg); } 30% { transform: rotate(12deg); } 40% { transform: rotate(-8deg); } } .bell-ring-active { animation: bell-ring 0.8s infinite ease-in-out; color: var(--brand, #10b981) !important; background-color: var(--brand-soft, rgba(16, 185, 129, 0.1)) !important; border-color: rgba(16, 185, 129, 0.2) !important; box-shadow: 0 0 10px rgba(16, 185, 129, 0.3); }`}</style>

      <Badge count={unreadCount()} max={99} variant="default" pulse={unreadCount() > 0 || isFlashing()}>
        <Tooltip content="系统消息" placement="bottom">
          <button
            onClick={toggleDropdown}
            class={`relative w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--brand)] hover:bg-brand-soft border border-transparent hover:border-[var(--brand-20)] transition-all duration-300 cursor-pointer focus:outline-none ${isFlashing() ? 'bell-ring-active' : ''}`}
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
          </button>
        </Tooltip>
      </Badge>

      <Show when={isOpen()}>
        <div
          class="absolute right-0 mt-2 w-80 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] rounded-xl shadow-xl overflow-hidden animate-fade-in z-50 flex flex-col max-h-[420px] transition-colors duration-300"
          style={{ "backdrop-filter": "blur(20px)" }}
        >
          <div class="px-4 py-3 bg-[var(--bg-panel)] border-b border-[var(--border-subtle)] flex items-center justify-between">
            <span class="text-xs font-bold text-[var(--text-primary)] flex items-center gap-1.5">
              <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4 text-[var(--brand)]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
              消息通知中心
            </span>
            <div class="flex items-center gap-3">
              <Show when={unreadCount() > 0}>
                <button onClick={markAllRead} class="text-[10px] text-[var(--brand)] font-bold hover:underline cursor-pointer bg-transparent border-none">一键已读</button>
              </Show>
              <Show when={messages().length > 0}>
                <Button
                  variant="ghost" size="xs"
                  class="text-[10px] !text-red-500 font-bold hover:underline cursor-pointer !p-0 !bg-transparent border-none"
                  confirmTitle="确认清除全部消息吗？" confirmDescription="清除后所有消息将被归档删除。"
                  confirmOkText="确认" confirmCancelText="取消" confirmOkVariant="danger" confirmPlacement="bottomRight"
                  onConfirm={archiveAllMessages}
                >
                  全部清除
                </Button>
              </Show>
            </div>
          </div>

          <div class="flex border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] p-1 gap-1 text-[10px]">
            <For keyed={false} each={[
              { id: 'all', label: '全部' }, { id: 'alert', label: '告警' }, { id: 'moments', label: '朋友圈' }, { id: 'chat', label: '聊天' }, { id: 'system', label: '系统' }
            ] as const}>
              {(tab) => {
                const isActive = createMemo(() => activeTab() === tab().id);
                return (
                  <button
                    onClick={() => setActiveTab(tab().id)}
                    class={`flex-1 py-1 text-center rounded-md cursor-pointer transition-all duration-200 border-none select-none ${ isActive() ? 'bg-brand-soft text-[var(--brand)] font-bold' : 'bg-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-panel)]' }`}
                  >
                    {tab().label}
                  </button>
                );
              }}
            </For>
          </div>

          <div class="flex-1 overflow-y-auto min-h-[120px]">
            <Show when={loading()}>
              <div class="flex flex-col items-center justify-center py-8 gap-2 text-gray-400">
                <div class="w-5 h-5 border-2 border-[var(--brand-20)] border-t-brand rounded-full animate-spin" />
                <span class="text-[10px] animate-pulse">正在获取消息...</span>
              </div>
            </Show>

            <Show when={!loading() && filteredMessages().length === 0}>
              <div class="flex flex-col items-center justify-center py-10 text-[var(--text-muted)] gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" class="w-8 h-8 text-gray-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
                <span class="text-xs">暂无该类别的消息通知</span>
              </div>
            </Show>

            <Show when={!loading() && filteredMessages().length > 0}>
              <div class="divide-y divide-[var(--border-subtle)]">
                <For keyed={false} each={filteredMessages()}>
                  {(item) => {
                    const isRead = createMemo(() => Boolean(item().is_read));
                    const isExpanded = createMemo(() => expandedId() === item().id);
                    const catStyle = createMemo(() => getCategoryIconAndBg(item().category));

                    return (
                      <div
                        onClick={() => handleItemClick(item())}
                        class={`p-3 text-left transition-all duration-200 relative group flex items-start gap-2.5 cursor-pointer hover:bg-[var(--bg-panel)] ${ isRead() ? 'text-[var(--text-secondary)]' : 'text-[var(--text-primary)] font-bold' }`}
                      >
                        <Show when={!isRead()}>
                          <div class="absolute top-4 left-2 w-1.5 h-1.5 rounded-full bg-[var(--brand)]" />
                        </Show>

                        <div class={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${catStyle().bg}`}>
                          <span class={`w-4 h-4 ${catStyle().icon}`}></span>
                        </div>

                        <div class="flex-1 min-w-0 pl-0.5 pr-1 transition-colors duration-300">
                          <div class="flex items-center justify-between gap-1">
                            <span
                              class={`text-[11px] truncate flex items-center gap-0.5 ${ isRead() ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-primary)] font-bold' }`}
                              innerHTML={formatMessageRichText(item().title)}
                            />
                            <div class="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <span class="text-[9px] text-[var(--text-muted)] font-mono">{formatMessageDate(item().created_at)}</span>
                              <div class="w-4.5 h-4.5 relative flex items-center justify-center">
                                <div class="absolute right-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none group-hover:pointer-events-auto">
                                  <Button
                                    variant="ghost" size="xs"
                                    class="!p-0.5 rounded hover:bg-red-50 !text-[var(--text-muted)] hover:!text-red-500 transition-colors cursor-pointer"
                                    confirmTitle="确认清除此消息吗？" confirmOkText="确认" confirmCancelText="取消" confirmOkVariant="danger" confirmPlacement="bottomRight"
                                    onConfirm={() => archiveMessage(item().id)}
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                          <Show when={isExpanded()}>
                            <div class="mt-2 p-2.5 bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.04)] rounded-lg text-[10px] text-[var(--text-secondary)] font-medium leading-relaxed transition-all duration-300 whitespace-pre-wrap pr-1">
                              <div innerHTML={formatMessageRichText(item().body || '')} />
                              <Show when={item().action_url}>
                                <div class="mt-2 flex justify-end">
                                  <Button variant="primary" size="xs" onClick={(e: MouseEvent) => { e.stopPropagation(); markAsRead(item().id, item().action_url); }} class="!text-[10px] !px-2 !py-0.5 !rounded-lg">
                                    前往跟进处理
                                  </Button>
                                </div>
                              </Show>
                            </div>
                          </Show>
                          <Show when={!isExpanded()}>
                            <p class="text-[10px] mt-0.5 leading-relaxed text-[var(--text-secondary)] line-clamp-2 pr-1" innerHTML={formatMessageRichText(item().body || '')} />
                          </Show>
                        </div>
                      </div>
                    );
                  }}
                </For>
              </div>
            </Show>
          </div>
        </div>
      </Show>
    </div>
  );
};
