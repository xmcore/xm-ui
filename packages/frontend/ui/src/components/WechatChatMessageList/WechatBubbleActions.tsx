import { Component, Show } from 'solid-js';
import { IconButton } from '../IconButton';
import { Popover } from '../Popover';
import { Button } from '../Button';
import type { WechatChatMessageItem } from './types';

export type WechatBubbleActionType =
  | 'copy'
  | 'quote'
  | 'forward'
  | 'favorite'
  | 'recall'
  | 'delete'
  | 'transcribe'
  | 'translate'
  | 'multiSelect';

export interface WechatBubbleActionsProps {
  message: WechatChatMessageItem;
  isSelf: boolean;
  onAction: (action: WechatBubbleActionType, message: WechatChatMessageItem) => void;
}

export const WechatBubbleActions: Component<WechatBubbleActionsProps> = (props) => {
  return (
    <div class="opacity-0 group-hover/msg:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-0.5 px-1 py-0.5 rounded-md bg-[rgba(255,255,255,0.95)] border border-[rgba(226,232,240,0.8)] shadow-xs shrink-0">
      <IconButton
        icon="i-carbon-copy"
        size="xs"
        variant="ghost"
        tooltip="复制"
        onClick={(e) => { e.stopPropagation(); props.onAction('copy', props.message); }}
      />
      <IconButton
        icon="i-carbon-quotes"
        size="xs"
        variant="ghost"
        tooltip="引用"
        onClick={(e) => { e.stopPropagation(); props.onAction('quote', props.message); }}
      />
      <IconButton
        icon="i-carbon-share"
        size="xs"
        variant="ghost"
        tooltip="转发"
        onClick={(e) => { e.stopPropagation(); props.onAction('forward', props.message); }}
      />
      <Popover
        trigger="click"
        placement="top"
        showArrow={true}
        content={
          <div class="flex flex-col min-w-[120px] p-1 gap-0.5">
            <Button
              size="sm"
              variant="ghost"
              class="!justify-start !text-xs"
              onClick={() => props.onAction('favorite', props.message)}
            >
              <span class="i-carbon-star mr-1.5" />收藏
            </Button>
            <Button
              size="sm"
              variant="ghost"
              class="!justify-start !text-xs"
              onClick={() => props.onAction('multiSelect', props.message)}
            >
              <span class="i-carbon-checkbox-checked mr-1.5" />多选
            </Button>
            <Show when={props.message.type === 'voice'}>
              <Button
                size="sm"
                variant="ghost"
                class="!justify-start !text-xs"
                onClick={() => props.onAction('transcribe', props.message)}
              >
                <span class="i-carbon-microphone mr-1.5" />转文字
              </Button>
            </Show>
            <Show when={!props.message.type || props.message.type === 'text'}>
              <Button
                size="sm"
                variant="ghost"
                class="!justify-start !text-xs"
                onClick={() => props.onAction('translate', props.message)}
              >
                <span class="i-carbon-translate mr-1.5" />翻译
              </Button>
            </Show>
            <Show when={props.isSelf}>
              <Button
                size="sm"
                variant="ghost"
                class="!justify-start !text-xs"
                onClick={() => props.onAction('recall', props.message)}
              >
                <span class="i-carbon-undo mr-1.5" />撤回
              </Button>
            </Show>
            <Button
              size="sm"
              variant="ghost"
              class="!justify-start !text-xs text-rose-600"
              confirmTitle="确定删除这条消息吗？"
              confirmOkVariant="danger"
              onConfirm={() => props.onAction('delete', props.message)}
            >
              <span class="i-carbon-trash-can mr-1.5" />删除
            </Button>
          </div>
        }
      >
        <IconButton icon="i-carbon-overflow-menu-horizontal" size="xs" variant="ghost" tooltip="更多操作" />
      </Popover>
    </div>
  );
};
