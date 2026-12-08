import { Component, Show, For, createMemo, createSignal, createTrackedEffect } from 'solid-js';
import { Empty } from '../Empty';
import { Button } from '../Button';
import { filePreview } from '../FilePreview';
import { WechatMessageBubble } from './WechatMessageBubble';
import { locateNearestTransferMessage } from './wechatLocateTransfer';
import { openWechatImageGallery } from './wechatImageGallery';
import type { WechatChatMessageListProps } from './types';

export const WechatChatMessageList: Component<WechatChatMessageListProps> = (props) => {
  let scrollContainerRef: HTMLDivElement | undefined;
  const [flashId, setFlashId] = createSignal<string | number | null>(null);
  let flashTimer: ReturnType<typeof setTimeout> | undefined;

  const messages = () => {
    const m = props.messages;
    if (typeof m === 'function') {
      try {
        return (m as any)() || [];
      } catch {
        return [];
      }
    }
    return Array.isArray(m) ? m : [];
  };

  const isLoading = () => (typeof props.loading === 'function' ? (props.loading as any)() : !!props.loading);
  const hasMore = () => (typeof props.hasMore === 'function' ? (props.hasMore as any)() : !!props.hasMore);
  const isLoadingMore = () => (typeof props.loadingMore === 'function' ? (props.loadingMore as any)() : !!props.loadingMore);
  const hasMoreLater = () => (typeof props.hasMoreLater === 'function' ? (props.hasMoreLater as any)() : !!props.hasMoreLater);
  const isLoadingMoreLater = () => (typeof props.loadingMoreLater === 'function' ? (props.loadingMoreLater as any)() : !!props.loadingMoreLater);

  let prevScrollHeight = 0;
  let prevScrollTop = 0;
  let prevFirstId: any = null;
  let isInitialScrolled = false;
  let lastSessionId: any = undefined;

  const scrollToBottom = (smooth = false) => {
    if (!scrollContainerRef) return;
    scrollContainerRef.scrollTo({
      top: scrollContainerRef.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
  };

  // 🔄 切换会话时重置滚动初始化标记
  createTrackedEffect(() => {
    const sId = typeof props.sessionId === 'function' ? (props.sessionId as any)() : props.sessionId;
    if (sId !== lastSessionId) {
      lastSessionId = sId;
      prevFirstId = null;
      isInitialScrolled = false;
      prevScrollHeight = 0;
      prevScrollTop = 0;
    }
  });

  // 🎯 目标消息智能定位平滑居中滚动 / 默认滚动到底部最新消息 / 向上翻页平滑保持视口位置
  createTrackedEffect(() => {
    const list = messages();
    const tId = props.targetId;
    if (list.length === 0) {
      prevFirstId = null;
      isInitialScrolled = false;
      return;
    }

    const currentFirstId = list[0]?.id;

    // 1. 若指定了 targetId 或包含 highlight 元素，执行目标聚焦平滑居中滚动
    const targetItem = tId != null ? list.find((m) => String(m.id) === String(tId)) : list.find((m) => m.highlight);
    if (targetItem && targetItem.id != null) {
      setTimeout(() => {
        const el = document.getElementById(`wechat-msg-${targetItem.id}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        if (flashTimer) clearTimeout(flashTimer);
        setFlashId(targetItem.id!);
        flashTimer = setTimeout(() => setFlashId(null), 3200);
      }, 160);
      prevFirstId = currentFirstId;
      return;
    }

    // 2. 若当前为向上翻页（原第一条依然存在但前面追加了更早消息），保持浏览视口稳定不跳动
    if (prevFirstId != null && currentFirstId !== prevFirstId && list.some((m) => m.id === prevFirstId)) {
      if (scrollContainerRef && prevScrollHeight > 0) {
        requestAnimationFrame(() => {
          if (scrollContainerRef) {
            const heightDiff = scrollContainerRef.scrollHeight - prevScrollHeight;
            scrollContainerRef.scrollTop = heightDiff + prevScrollTop;
          }
        });
      }
      prevFirstId = currentFirstId;
      return;
    }

    // 3. 正常聊天模式（初次打开、切换会话、新消息进入）：默认平滑/自动贴底展示最新消息
    prevFirstId = currentFirstId;
    requestAnimationFrame(() => {
      scrollToBottom(false);
      setTimeout(() => {
        scrollToBottom(false);
        isInitialScrolled = true;
      }, 60);
      setTimeout(() => {
        scrollToBottom(false);
      }, 160);
    });
  });

  // 🖱️ 鼠标滚轮/滑动监听：用户主动接近顶部或底部时自动触发加载更多
  const handleScroll = (e: Event) => {
    const el = e.currentTarget as HTMLElement;
    if (!el) return;

    prevScrollHeight = el.scrollHeight;
    prevScrollTop = el.scrollTop;

    // 用户主动向上滑动接近顶部（<= 40px），自动拉取更早历史
    if (isInitialScrolled && el.scrollTop <= 40 && hasMore() && !isLoadingMore()) {
      props.onLoadMore?.();
    }

    // 向下滑动接近底部（<= 40px），自动拉取后续消息
    const distToBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    if (distToBottom <= 40 && hasMoreLater() && !isLoadingMoreLater()) {
      props.onLoadMoreLater?.();
    }
  };

  const handleLoadEarlierClick = () => {
    if (scrollContainerRef) {
      prevScrollHeight = scrollContainerRef.scrollHeight;
      prevScrollTop = scrollContainerRef.scrollTop;
    }
    props.onLoadMore?.();
  };

  const handleImageClick = (clickedUrl: string) => {
    if (props.onImageClick) {
      props.onImageClick(clickedUrl);
      return;
    }
    // 全屏画廊：左右浏览本会话已加载的全部聊天图片（按需解码，邻图预加载）
    openWechatImageGallery(messages(), clickedUrl);
  };

  const handleFileClick = (file: { name: string; url?: string }) => {
    if (props.onFileClick) {
      props.onFileClick(file);
      return;
    }
    if (file.url) {
      filePreview.open({
        filename: file.name,
        url: file.url,
        fullScreen: true,
      });
    }
  };

  const locateNearestTransfer = (fromMsg: { id?: string | number }) => {
    const tid = locateNearestTransferMessage(messages(), fromMsg);
    if (tid == null) return;
    if (flashTimer) clearTimeout(flashTimer);
    setFlashId(tid);
    flashTimer = setTimeout(() => setFlashId(null), 1600);
  };

  return (
    <div
      ref={scrollContainerRef}
      onScroll={handleScroll}
      class={[
        // 纵向滚动即可；避免 overflow-x-hidden 裁切卡片 hover 描边
        'flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col w-full max-w-full min-w-0 bg-[#ededed]',
        messages().length === 0 ? 'items-center justify-center' : '',
        props.class || '',
      ].join(' ')}
    >
      {/* 初次加载状态占位 */}
      <Show when={isLoading() && messages().length === 0}>
        <div class="m-auto py-12 flex flex-col items-center justify-center">
          <Empty
            icon="i-carbon-circle-dash animate-spin"
            description="正在读取微信聊天消息..."
            compact={true}
          />
        </div>
      </Show>

      {/* 空数据占位 */}
      <Show when={!isLoading() && messages().length === 0}>
        <div class="m-auto py-12 flex flex-col items-center justify-center">
          <Empty description={props.emptyText || '暂无微信聊天记录'} compact={true} />
        </div>
      </Show>

      {/* 消息流主体 */}
      <Show when={messages().length > 0}>
        <div class="flex flex-col gap-4 w-full max-w-full min-w-0">
          <Show when={props.showHistoryHint !== false}>
          {/* 顶部加载更早历史按钮 / 触顶提示 */}
          <div class="py-1.5 flex justify-center w-full">
            <Show
              when={hasMore()}
              fallback={
                <span class="text-[10px] text-[var(--text-muted)] opacity-60">—— 已加载全部更早历史记录 ——</span>
              }
            >
              <Button
                variant="outline"
                size="sm"
                onClick={handleLoadEarlierClick}
                disabled={isLoadingMore()}
                class="!rounded-full !text-[11px] !py-0.5 !px-3 shadow-xs"
              >
                <Show when={isLoadingMore()} fallback={<span class="i-carbon-time text-xs mr-1" />}>
                  <span class="i-carbon-circle-dash animate-spin text-xs mr-1" />
                </Show>
                <span>{isLoadingMore() ? '正在拉取更早历史...' : '查看更早历史消息'}</span>
              </Button>
            </Show>
          </div>
          </Show>

          {/* 消息列表气泡循环渲染 */}
          <For
            each={messages()}
            keyed={(item) =>
              item?.id != null
                ? String(item.id)
                : `${item?.senderName || ''}_${item?.time || ''}_${item?.content || ''}`
            }
          >
            {(item) => {
              const msg = createMemo(() => (typeof item === 'function' ? (item as any)() : item));
              const isSelf = createMemo(() => !!msg()?.isSelf);
              const flash = createMemo(() => msg()?.id != null && String(flashId()) === String(msg()?.id));
              const selected = createMemo(
                () => !!props.selectable && msg()?.id != null && (props.selectedIds || []).some((sid) => String(sid) === String(msg()?.id)),
              );
              return (
                <WechatMessageBubble
                  message={msg()}
                  isSelf={isSelf()}
                  flash={flash()}
                  selectable={props.selectable}
                  selected={selected()}
                  onToggleSelect={props.onToggleSelect}
                  onContextAction={props.onContextAction}
                  onImageClick={handleImageClick}
                  onFileClick={handleFileClick}
                  onLocateTransfer={() => locateNearestTransfer(msg())}
                  onOpenTrace={props.onOpenTrace}
                  onRetry={props.onRetry}
                />
              );
            }}
          </For>

          {/* 底部加载后续最新消息按钮 / 触底提示 */}
          <Show when={hasMoreLater()}>
            <div class="py-2 flex justify-center w-full">
              <Button
                variant="outline"
                size="sm"
                onClick={() => props.onLoadMoreLater?.()}
                disabled={isLoadingMoreLater()}
                class="!rounded-full !text-[11px] !py-0.5 !px-3 shadow-xs"
              >
                <Show when={isLoadingMoreLater()} fallback={<span class="i-carbon-arrow-down text-xs mr-1" />}>
                  <span class="i-carbon-circle-dash animate-spin text-xs mr-1" />
                </Show>
                <span>{isLoadingMoreLater() ? '正在拉取后续消息...' : '查看后续最新消息'}</span>
              </Button>
            </div>
          </Show>
        </div>
      </Show>
    </div>
  );
};
