import { Component, Show, createSignal, createMemo, createEffect } from 'solid-js';
import { Avatar } from '../Avatar';
import { Checkbox } from '../Checkbox';
import { IconButton } from '../IconButton';
import type { WechatChatMessageItem } from './types';
import { WechatBubbleEditor } from './WechatBubbleEditor';
import { WechatBubbleActions, type WechatBubbleActionType } from './WechatBubbleActions';
import { WechatRichPayload, isRichCardShell } from './WechatRichPayload';
import { WechatBubbleIndicators } from './WechatBubbleIndicators';
import { formatMessageTime, isWechatSystemMessage } from './wechatBubbleUtils';

export interface WechatMessageBubbleProps {
  message: WechatChatMessageItem;
  isSelf: boolean;
  showAvatar?: boolean;
  /** 默认 false：有居中时间分隔时不再在气泡下重复打点，对齐微信 */
  showTime?: boolean;
  flash?: boolean;
  onImageClick?: (url: string) => void;
  onFileClick?: (file: { name: string; url?: string }) => void;
  onLocateTransfer?: () => void;
  /** 溯源入口（单条消息的 message.onOpenTrace 优先） */
  onOpenTrace?: (message: WechatChatMessageItem) => void;
  /** 失败重试（单条消息的 message.onRetry 优先） */
  onRetry?: (message: WechatChatMessageItem) => void;
  /** 多选模式 */
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (message: WechatChatMessageItem) => void;
  /** 气泡快捷操作 */
  onContextAction?: (action: WechatBubbleActionType, message: WechatChatMessageItem) => void;
}

function isTimeDivider(msg: WechatChatMessageItem): boolean {
  if ((msg as any).type === 'time') return true;
  const c = (msg.content || '').trim();
  return c.startsWith('[时间]');
}

/** 单条消息气泡：对齐微信 PC — 头像顶对齐、圆角方头像、时间居中分隔 */
export const WechatMessageBubble: Component<WechatMessageBubbleProps> = (props) => {
  const [imgError, setImgError] = createSignal(false);
  const isSelf = createMemo(() => props.isSelf ?? !!props.message.isSelf);
  const isSystem = createMemo(() => isWechatSystemMessage(props.message));
  const isTime = createMemo(() => isTimeDivider(props.message));
  const isCardShell = createMemo(() => !isSystem() && !isTime() && isRichCardShell(props.message));
  const editing = createMemo(() => !!props.message.editable && !isCardShell());
  const [boxH, setBoxH] = createSignal(0);
  createEffect(
    () => (editing() ? props.message.editHeight || 0 : 0),
    (h) => {
      if (h <= 0) setBoxH(0);
      else setBoxH((prev) => (prev > 0 ? prev : h));
    },
  );
  const lockedH = () => Math.max(boxH(), editing() ? props.message.editHeight || 0 : 0);
  const domId = createMemo(() =>
    props.message.id != null ? `wechat-msg-${props.message.id}` : undefined,
  );

  const openTrace = () => {
    if (props.message.onOpenTrace) props.message.onOpenTrace();
    else props.onOpenTrace?.(props.message);
  };
  const hasRetry = () => !!(props.message.onRetry || props.onRetry);
  const retry = () => {
    if (props.message.onRetry) props.message.onRetry();
    else props.onRetry?.(props.message);
  };

  return (
    <Show
      when={!isSystem() && !isTime()}
      fallback={
        <div
          id={domId()}
          class={[
            'flex w-full justify-center my-2 px-4 transition-colors duration-500 rounded-lg',
            { 'bg-[rgba(87,107,149,0.12)]': !!props.flash && isSystem() },
          ]}
        >
          <div
            class={[
              'max-w-[90%] text-center leading-relaxed select-text',
              isTime() ? 'text-[12px] text-[#b2b2b2]' : 'text-[13px] text-[#888888]',
            ]}
          >
            <Show
              when={!isTime()}
              fallback={
                <span>
                  {(props.message.content || '').replace(/^\[时间\]\s*/, '').trim()}
                </span>
              }
            >
              <WechatRichPayload
                message={props.message}
                isSelf={false}
                onImageClick={props.onImageClick}
                onFileClick={props.onFileClick}
                onLocateTransfer={props.onLocateTransfer}
                imgError={imgError()}
                setImgError={setImgError}
              />
            </Show>
          </div>
        </div>
      }
    >
      <div
        id={domId()}
        class={[
          'group/msg flex w-full mb-2.5 transition-all duration-500 rounded-lg items-start gap-2',
          isSelf() ? 'justify-end' : 'justify-start',
          {
            'bg-[rgba(var(--brand-rgb),0.12)] shadow-[0_0_0_3px_rgba(var(--brand-rgb),0.55)] animate-pulse':
              !!props.flash,
          },
        ]}
      >
        <Show when={props.selectable}>
          <div class="pt-2 shrink-0">
            <Checkbox
              checked={!!props.selected}
              onChange={() => props.onToggleSelect?.(props.message)}
            />
          </div>
        </Show>
        {/* 头像与气泡顶对齐（对齐微信，非垂直居中） */}
        <div class={['flex max-w-[75%] gap-2 items-start', isSelf() ? 'flex-row-reverse' : 'flex-row']}>
          <Show when={props.showAvatar !== false}>
            <div class="flex-shrink-0">
              <Avatar
                src={props.message.avatar || props.message.senderAvatar}
                name={props.message.senderName || '?'}
                size={36}
                shape="square"
              />
            </div>
          </Show>
          <div class={['flex flex-col min-w-0', isSelf() ? 'items-end' : 'items-start']}>
            <Show when={!isSelf() && props.message.senderName}>
              <div class="text-[11px] text-[#b2b2b2] mb-0.5 px-0.5 truncate max-w-full">
                {props.message.senderName}
              </div>
            </Show>
            <div class={['flex items-center gap-1 max-w-full', isSelf() ? 'flex-row-reverse' : 'flex-row']}>
            <div
              data-wechat-bubble
              style={editing() && props.message.editWidth ? {
                width: `${props.message.editWidth}px`,
                'min-width': `${props.message.editWidth}px`,
                height: lockedH() > 0 ? `${lockedH()}px` : undefined,
                'min-height': lockedH() > 0 ? `${lockedH()}px` : undefined,
              } : undefined}
              class={[
                'relative break-words text-[14px] leading-relaxed overflow-hidden',
                editing() ? 'shrink-0' : '',
                {
                  'rounded-md': true,
                  'px-3 py-2': !isCardShell(),
                  'p-0.5': isCardShell(),
                  'bg-[#95ec69] text-[#191919]': isSelf() && !isCardShell(),
                  'bg-white text-[#191919]': !isSelf() && !isCardShell(),
                  'bg-transparent shadow-none': isCardShell(),
                },
              ]}
            >
              <Show
                when={editing()}
                fallback={
                  <WechatRichPayload
                    message={props.message}
                    isSelf={isSelf()}
                    onImageClick={props.onImageClick}
                    onFileClick={props.onFileClick}
                    onLocateTransfer={props.onLocateTransfer}
                    imgError={imgError()}
                    setImgError={setImgError}
                  />
                }
              >
                <WechatBubbleEditor
                  value={props.message.content}
                  focus={props.message.editFocus}
                  onInput={(val) => props.message.onContentChange?.(val)}
                  onGrow={(contentH) => {
                    const next = contentH + 16;
                    setBoxH((prev) => (next > prev ? next : prev));
                  }}
                />
              </Show>
            </div>
            <Show when={editing() && !!props.message.onPolish}>
              <IconButton
                icon="i-carbon-magic-wand"
                size="xs"
                variant="ghost"
                tooltip="AI 润色"
                loading={props.message.polishLoading}
                confirmTitle="用 AI 润色这条回复吗？"
                confirmDescription="会结合这段聊天的上下文改写回复，保留已有的价格和承诺。不会发到微信。"
                confirmOkText="开始润色"
                onConfirm={() => props.message.onPolish?.()}
                onClick={(e) => e.stopPropagation()}
              />
            </Show>
            <Show when={!editing() && !!props.onContextAction}>
              <WechatBubbleActions
                message={props.message}
                isSelf={isSelf()}
                onAction={(action, msg) => props.onContextAction?.(action, msg)}
              />
            </Show>
            <WechatBubbleIndicators
              message={props.message}
              isSelf={isSelf()}
              onOpenTrace={openTrace}
              onRetry={hasRetry() ? retry : undefined}
            />
            </div>
            <Show when={isSelf() && props.message.isRead !== undefined}>
              <div class="text-[10px] text-[#b2b2b2] mt-0.5 px-0.5">
                {props.message.isRead ? '已读' : '未读'}
              </div>
            </Show>
            <Show when={props.showTime === true && (props.message.timestamp || props.message.time)}>
              <div class="text-[10px] text-[#b2b2b2] mt-1 px-0.5">
                {formatMessageTime(props.message.timestamp ?? props.message.time)}
              </div>
            </Show>
          </div>
        </div>
      </div>
    </Show>
  );
};

export default WechatMessageBubble;
