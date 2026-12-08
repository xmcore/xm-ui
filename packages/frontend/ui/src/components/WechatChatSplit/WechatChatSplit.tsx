import { Show, type Component } from 'solid-js';
import { WechatChatMessageList, type WechatChatMessageItem, type WechatChatMessageListProps } from '../WechatChatMessageList';
import { WechatSessionList, type WechatSessionItem } from '../WechatSessionList';

export interface WechatChatSplitProps {
  sessions: WechatSessionItem[];
  activeId?: string | null;
  onSelect?: (item: WechatSessionItem) => void;
  /** 是否显示左侧会话列表；未传时智能判断（仅 sessions.length > 1 时显示） */
  showSessionList?: boolean;
  listEmptyText?: string;
  messages: WechatChatMessageItem[] | (() => WechatChatMessageItem[]);
  loading?: WechatChatMessageListProps['loading'];
  sessionId?: string;
  targetId?: string | number | null;
  hasMore?: WechatChatMessageListProps['hasMore'];
  loadingMore?: WechatChatMessageListProps['loadingMore'];
  onLoadMore?: () => void;
  hasMoreLater?: WechatChatMessageListProps['hasMoreLater'];
  loadingMoreLater?: WechatChatMessageListProps['loadingMoreLater'];
  onLoadMoreLater?: () => void;
  emptyText?: string;
  selfName?: string;
  onOpenTrace?: WechatChatMessageListProps['onOpenTrace'];
  onRetry?: WechatChatMessageListProps['onRetry'];
  class?: string;
}

/** 左会话列表、右聊天记录。与聊天接管同一套微信零件，禁止业务仓再拼一套。 */
export const WechatChatSplit: Component<WechatChatSplitProps> = (props) => {
  const showList = () => props.showSessionList ?? ((props.sessions?.length ?? 0) > 1);

  return (
    <div class={['flex h-full min-h-0 bg-[#f9fafb]', props.class]}>
      <Show when={showList()}>
        <div class="w-[240px] shrink-0 min-h-0 border-r border-[var(--border-subtle)] bg-white flex flex-col">
          <WechatSessionList
            sessions={props.sessions}
            activeId={props.activeId}
            onSelect={props.onSelect}
            emptyText={props.listEmptyText || '没有会话'}
            class="flex-1 min-h-0"
          />
        </div>
      </Show>
      <div class="flex-1 min-w-0 min-h-0 flex flex-col">
        <WechatChatMessageList
          sessionId={props.sessionId}
          targetId={props.targetId}
          messages={props.messages}
          loading={props.loading}
          hasMore={props.hasMore}
          loadingMore={props.loadingMore}
          onLoadMore={props.onLoadMore}
          hasMoreLater={props.hasMoreLater}
          loadingMoreLater={props.loadingMoreLater}
          onLoadMoreLater={props.onLoadMoreLater}
          emptyText={props.emptyText || '暂无本地聊天记录'}
          selfName={props.selfName || '我'}
          onOpenTrace={props.onOpenTrace}
          onRetry={props.onRetry}
        />
      </div>
    </div>
  );
};
