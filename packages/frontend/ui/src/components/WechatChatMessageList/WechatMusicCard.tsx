import { Component, Show } from 'solid-js';
import { Image } from '../Image';
import { proxyWechatCdnUrl } from './wechatBubbleUtils';

export interface ParsedMusicCard {
  title: string;
  singer?: string;
  thumb?: string;
  url?: string;
}

export function parseMusicContent(content?: string): ParsedMusicCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[音乐卡]')) {
    try {
      const raw = JSON.parse(t.slice('[音乐卡]'.length));
      const thumb = proxyWechatCdnUrl(raw.thumb || raw.songalbumurl || raw.cover || raw.albumUrl) || undefined;
      return {
        title: String(raw.title || '音乐'),
        singer: raw.singer || raw.des || undefined,
        thumb,
        url: raw.url || raw.dataurl || undefined,
      };
    } catch {
      return { title: '音乐' };
    }
  }
  if (t.startsWith('[音乐]')) {
    return { title: t.replace(/^\[音乐\]\s*/, '').trim() || '音乐' };
  }
  return null;
}

interface WechatMusicCardProps {
  content?: string;
  isSelf?: boolean;
}

/** 音乐分享卡 — 外层禁止 overflow-hidden，避免 hover 描边被裁切 */
export const WechatMusicCard: Component<WechatMusicCardProps> = (props) => {
  const card = () => parseMusicContent(props.content);
  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div
          class="w-[230px] rounded-xl bg-white border border-[#e5e7eb] shadow-xs text-left select-none cursor-pointer hover:border-[var(--brand)] transition-colors flex"
          onClick={() => { if (c().url) window.open(c().url, '_blank', 'noopener,noreferrer'); }}
        >
          <Show
            when={c().thumb}
            fallback={
              <div class="w-16 h-16 rounded-l-xl bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center shrink-0 overflow-hidden">
                <span class="i-carbon-music text-xl" />
              </div>
            }
          >
            <div class="w-16 h-16 shrink-0 rounded-l-xl overflow-hidden">
              <Image src={c().thumb!} alt={c().title} fit="cover" class="w-full h-full" radius="none" />
            </div>
          </Show>
          <div class="flex-1 min-w-0 px-2.5 py-2 flex flex-col justify-center">
            <span class="text-xs font-semibold text-gray-900 truncate">{c().title}</span>
            <Show when={c().singer}>
              <span class="text-[10px] text-gray-500 truncate mt-0.5">{c().singer}</span>
            </Show>
          </div>
        </div>
      )}
    </Show>
  );
};
