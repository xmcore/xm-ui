import { Component, Show } from 'solid-js';
import { resolveLocalWechatAvatarDisplayUrl } from '../../utils/localWechatAvatarUrl';
import { Avatar } from '../Avatar';
import type { WechatSessionItem } from './types';

export interface WechatSessionRowProps {
  item: WechatSessionItem;
  active?: boolean;
  onSelect?: (item: WechatSessionItem) => void;
  resolveAvatar?: (item: WechatSessionItem) => string | undefined;
}

/**
 * 单行会话：对齐微信 PC
 * 左圆角方头像 · 上行「名称 | 时间」· 下行「预览 | 未读红点」
 * 置顶行浅灰底（#ededed），普通行透明（继承列表底）
 */
export const WechatSessionRow: Component<WechatSessionRowProps> = (props) => {
  /** resolveAvatar 优先：业务侧负责 Tauri 本地 API 前缀与解密端点，避免相对路径抢在解析器之前导致首字回退 */
  const avatarSrc = () => {
    if (!props.item) return '';
    const resolved = props.resolveAvatar?.(props.item);
    if (resolved) return resolved;
    const raw = props.item.avatar || '';
    if (!raw) return '';
    return resolveLocalWechatAvatarDisplayUrl(raw) ?? raw;
  };
  const unread = () => Number(props.item?.unreadCount || 0);

  return (
    <div
      role="button"
      class={[
        'px-3 py-2.5 flex items-center gap-2.5 cursor-pointer transition-colors select-none',
        props.active
          ? 'bg-[rgba(var(--brand-rgb),0.12)]'
          : props.item?.isPinned
            ? 'bg-[#ededed] hover:bg-[#e5e5e5]'
            : 'bg-transparent hover:bg-[#ededed]',
      ]}
      onClick={() => props.item && props.onSelect?.(props.item)}
    >
      <div class="relative shrink-0">
        <Avatar
          src={avatarSrc()}
          name={props.item?.name || (props.item?.isGroup ? '群' : '?')}
          size={40}
          shape="square"
        />
        <Show when={props.item?.isTakeover}>
          <span
            class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-amber-500 border border-white"
            title="人工接管中"
          />
        </Show>
        <Show when={!props.item?.isTakeover && props.item?.isOnline}>
          <span
            class="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[var(--brand)] border-2 border-white"
            title="在线"
          />
        </Show>
      </div>

      <div class="flex-1 min-w-0 flex flex-col gap-0.5">
        <div class="flex items-center justify-between gap-2 min-w-0">
          <span class="text-[13px] font-medium text-[#191919] truncate leading-tight">
            {props.item?.name || '未知会话'}
          </span>
          <div class="flex items-center gap-1 shrink-0">
            <Show when={props.item?.isMuted}>
              <span class="i-carbon-notification-off text-[11px] text-[#b2b2b2]" title="消息免打扰" />
            </Show>
            <Show when={props.item?.lastTime}>
              <span class="text-[11px] text-[#b2b2b2] leading-tight">{props.item?.lastTime}</span>
            </Show>
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 min-w-0">
          <p class="text-[12px] text-[#b2b2b2] truncate leading-tight flex-1 min-w-0">
            <Show when={props.item?.hasMention}>
              <span class="text-[#fa5151] mr-1">[有人@我]</span>
            </Show>
            <Show when={!props.item?.hasMention && props.item?.draftText?.trim()}>
              <span class="text-[#fa5151] mr-1">[草稿]</span>
              <span>{props.item?.draftText?.trim()}</span>
            </Show>
            <Show when={props.item?.hasMention || !props.item?.draftText?.trim()}>
              {props.item?.lastMessage?.trim() || '\u00A0'}
            </Show>
          </p>
          <Show when={unread() > 0}>
            <span
              class={[
                'min-w-[16px] h-4 px-1 rounded-full text-white text-[10px] font-bold leading-4 text-center shrink-0',
                props.item?.isMuted ? 'bg-[#b2b2b2]' : 'bg-[#fa5151]',
              ]}
            >
              {unread() > 99 ? '99+' : unread()}
            </span>
          </Show>
        </div>
      </div>
    </div>
  );
};
