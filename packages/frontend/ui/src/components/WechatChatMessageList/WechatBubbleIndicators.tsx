import { Component, Show, createMemo } from 'solid-js';
import { CitationBadge } from '../CitationBadge';
import { SendStatusIndicator } from '../SendStatusIndicator';
import { IconButton } from '../IconButton';
import type { WechatChatMessageItem } from './types';

/**
 * WechatBubbleIndicators — 气泡下方的回复溯源与发送状态指示
 * 纯增量零件：调用方不传 status/traceId/citations 时整体不渲染，
 * 既有 11+ 复用页面的气泡视觉零变化。
 */
export interface WechatBubbleIndicatorsProps {
  message: WechatChatMessageItem;
  isSelf?: boolean;
  onOpenTrace?: () => void;
  onRetry?: () => void;
  retrying?: boolean;
}

export const WechatBubbleIndicators: Component<WechatBubbleIndicatorsProps> = (props) => {
  const status = createMemo(() => props.message.status);
  const traceId = createMemo(() => props.message.traceId);
  const citationTotal = createMemo(() => props.message.citationTotal);
  const citationList = createMemo(() => props.message.citations);
  const citationCount = createMemo(() => citationTotal() ?? citationList()?.length ?? 0);
  const citationKnown = createMemo(
    () =>
      citationTotal() != null ||
      (citationList()?.length ?? 0) > 0 ||
      props.message.citationMatched != null,
  );
  // 仅己方/机器人回复展示回复溯源与发送状态，对方消息不显示
  const isBotReply = createMemo(() => props.message.isBotReply === true);
  const hasIndicator = createMemo(
    () => props.isSelf !== false && (!!status() || !!traceId() || citationKnown() || isBotReply()),
  );

  return (
    <Show when={hasIndicator()}>
      <div class="shrink-0 flex items-center gap-1">
        <Show when={citationKnown()}>
          <CitationBadge
            count={citationCount()}
            matched={props.message.citationMatched}
            hasTrace={!!traceId()}
            onOpen={props.onOpenTrace}
          />
        </Show>
        <Show when={!citationKnown() && (!!traceId() || isBotReply())}>
          <IconButton
            icon="i-carbon-curved-line-solid"
            size="xs"
            variant="ghost"
            hoverStyle="brand"
            tooltip="查看这条回复的溯源"
            onClick={(event) => {
              event.stopPropagation();
              props.onOpenTrace?.();
            }}
          />
        </Show>
        <SendStatusIndicator
          status={status()}
          detail={props.message.detail}
          retrying={props.retrying ?? props.message.retrying}
          onRetry={props.onRetry}
        />
      </div>
    </Show>
  );
};

export default WechatBubbleIndicators;
