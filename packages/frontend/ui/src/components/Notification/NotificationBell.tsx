import { createSignal, onSettled, onCleanup, Show, Component } from 'solid-js';
import { Popover } from '../Popover';
import { Button } from '../Button';
import { NotificationCenter } from './NotificationCenter';
import type { NotificationBellProps, NotificationItem } from './types';

export const NotificationBell: Component<NotificationBellProps> = (props) => {
  const [isOpen, setIsOpen] = createSignal(false);
  const [internalMessages, setInternalMessages] = createSignal<NotificationItem[]>([]);
  const [internalUnread, setInternalUnread] = createSignal(0);
  const [loading, setLoading] = createSignal(false);

  const effectiveMessages = () => props.messages ?? internalMessages();
  const effectiveUnread = () => {
    if (typeof props.unreadCount === 'number') return props.unreadCount;
    if (props.messages) return props.messages.filter((m) => !m.is_read).length;
    return internalUnread();
  };

  const apiBaseUrl = () => props.apiBase || '/api/notifications';

  const fetchUnreadCount = async () => {
    if (props.unreadCount !== undefined || props.messages !== undefined) return;
    try {
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('xm_access_token') : null;
      if (!token) return;
      const res = await fetch(`${apiBaseUrl()}/api/v1/user/messages/unread`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const data = json.data || json;
        const total = typeof data.total === 'number' ? data.total : data.unread_total;
        if (typeof total === 'number') {
          setInternalUnread(total);
        }
      }
    } catch {
      // 网络静默降级
    }
  };

  const fetchMessagesList = async () => {
    if (props.messages !== undefined) return;
    try {
      setLoading(true);
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('xm_access_token') : null;
      if (!token) return;
      const res = await fetch(`${apiBaseUrl()}/api/v1/user/messages?page=1&page_size=30`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const json = await res.json();
        const list = json.data?.items || json.items || [];
        setInternalMessages(
          list.map((item: any) => ({
            id: String(item.id),
            title: item.title,
            body: item.body || item.content || '',
            category: item.category || 'system',
            severity: item.severity || 'info',
            is_read: Boolean(item.is_read),
            created_at: item.created_at || new Date().toISOString(),
            action_url: item.action_url,
            app_key: item.app_key,
          }))
        );
      }
    } catch {
      // 网络静默降级
    } finally {
      setLoading(false);
    }
  };

  const markSingleRead = async (id: string) => {
    props.onMarkRead?.(id);
    setInternalMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, is_read: true } : m))
    );
    setInternalUnread((c) => Math.max(0, c - 1));

    try {
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('xm_access_token') : null;
      if (!token) return;
      await fetch(`${apiBaseUrl()}/api/v1/user/messages/read/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // 静默处理
    }
  };

  const markAllAsRead = async () => {
    props.onMarkAllRead?.();
    setInternalMessages((prev) => prev.map((m) => ({ ...m, is_read: true })));
    setInternalUnread(0);

    try {
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('xm_access_token') : null;
      if (!token) return;
      await fetch(`${apiBaseUrl()}/api/v1/user/messages/read-all`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ source: null }),
      });
    } catch {
      // 静默处理
    }
  };

  const archiveSingle = async (id: string) => {
    props.onArchive?.(id);
    setInternalMessages((prev) => prev.filter((m) => m.id !== id));
    fetchUnreadCount();

    try {
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('xm_access_token') : null;
      if (!token) return;
      await fetch(`${apiBaseUrl()}/api/v1/user/messages/archive/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // 静默处理
    }
  };

  const archiveAll = async () => {
    setInternalMessages([]);
    setInternalUnread(0);

    try {
      const token = typeof localStorage !== 'undefined' ? localStorage.getItem('xm_access_token') : null;
      if (!token) return;
      await fetch(`${apiBaseUrl()}/api/v1/user/messages/archive-all`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      // 静默处理
    }
  };

  onSettled(() => {
    if (props.enableAutoFetch !== false && props.unreadCount === undefined) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, props.pollInterval || 15000);
      onCleanup(() => clearInterval(interval));
    }
  });

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (open) {
      fetchMessagesList();
    }
  };

  const handleItemClick = (item: NotificationItem) => {
    if (item.action_url) {
      if (props.onNavigate) {
        props.onNavigate(item.action_url);
      } else if (typeof window !== 'undefined') {
        window.open(item.action_url, '_blank');
      }
      setIsOpen(false);
    }
  };

  return (
    <Popover
      trigger="click"
      placement={props.placement || 'bottomRight'}
      open={isOpen()}
      onOpenChange={handleOpenChange}
      plain={true}
      noPadding={true}
      content={
        <div class="w-[360px] max-w-[92vw] shadow-2xl rounded-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 border border-gray-200">
          <NotificationCenter
            messages={effectiveMessages()}
            loading={loading()}
            onItemClick={handleItemClick}
            onMarkRead={markSingleRead}
            onMarkAllRead={markAllAsRead}
            onArchive={archiveSingle}
            onArchiveAll={archiveAll}
          />
        </div>
      }
    >
      <div class={['relative inline-flex items-center justify-center', props.class]}>
        <Button
          variant="ghost"
          size={props.size || 'sm'}
          class="!p-1.5 !rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 transition-colors relative"
          onClick={() => handleOpenChange(!isOpen())}
        >
          <span class="i-carbon-notification text-base block" />

          {/* 未读数字徽标或小红点 */}
          <Show when={effectiveUnread() > 0}>
            <span
              class="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center border-2 border-white shadow-sm"
              style={{ background: 'var(--brand)' }}
            >
              {effectiveUnread() > 99 ? '99+' : effectiveUnread()}
            </span>
          </Show>
        </Button>
      </div>
    </Popover>
  );
};
