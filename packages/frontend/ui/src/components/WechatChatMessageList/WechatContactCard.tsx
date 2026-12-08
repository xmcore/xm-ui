import { Component, Show } from 'solid-js';
import { Image } from '../Image';
import { normalizeAvatarUrl } from './wechatBubbleUtils';

export interface ParsedContactCard {
  nickname: string;
  username?: string;
  avatar?: string;
  province?: string;
  city?: string;
}

export function parseContactContent(content?: string): ParsedContactCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[名片卡]')) {
    try {
      const raw = JSON.parse(t.slice('[名片卡]'.length));
      return {
        nickname: String(raw.nickname || '微信好友'),
        username: raw.username || undefined,
        avatar: normalizeAvatarUrl(raw.avatar) || undefined,
        province: raw.province || undefined,
        city: raw.city || undefined,
      };
    } catch {
      return { nickname: '微信好友' };
    }
  }
  if (t.startsWith('[名片]')) {
    return { nickname: t.replace(/^\[名片\]\s*/, '').trim() || '微信好友' };
  }
  return null;
}

interface WechatContactCardProps {
  content?: string;
  isSelf?: boolean;
}

/** 个人/公众号名片卡 */
export const WechatContactCard: Component<WechatContactCardProps> = (props) => {
  const card = () => parseContactContent(props.content);
  const region = () => [card()?.province, card()?.city].filter(Boolean).join(' · ');
  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div class="w-[220px] rounded-xl bg-white border border-[#e5e7eb] shadow-xs overflow-hidden text-left select-none">
          <div class="px-3 py-2.5 flex items-center gap-2.5">
            <Show
              when={c().avatar}
              fallback={
                <div class="w-11 h-11 rounded-lg bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0 font-bold">
                  {(c().nickname || '友').charAt(0)}
                </div>
              }
            >
              <Image src={c().avatar!} alt={c().nickname} fit="cover" class="w-11 h-11 shrink-0" radius="lg" />
            </Show>
            <div class="flex flex-col min-w-0 flex-1">
              <span class="text-sm font-semibold text-gray-900 truncate">{c().nickname}</span>
              <Show when={c().username && !String(c().username).startsWith('v3_')}>
                <span class="text-[10px] text-gray-400 font-mono truncate">{c().username}</span>
              </Show>
              <Show when={region()}>
                <span class="text-[10px] text-gray-500 truncate">{region()}</span>
              </Show>
            </div>
          </div>
          <div class="px-3 py-1.5 border-t border-gray-100 text-[10px] text-gray-400 flex items-center gap-1">
            <span class="i-carbon-user-identification text-[12px] text-[var(--brand)]" />
            个人名片
          </div>
        </div>
      )}
    </Show>
  );
};
