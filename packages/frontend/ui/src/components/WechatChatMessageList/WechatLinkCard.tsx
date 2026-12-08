import { Component, Show } from 'solid-js';
import { Image } from '../Image';
import { openWebpagePreview } from '../FilePreview';
import { proxyWechatCdnUrl } from './wechatBubbleUtils';

export interface ParsedLinkCard {
  title: string;
  des?: string;
  url?: string;
  thumb?: string;
  source?: string;
  kind?: 'mp' | 'web' | 'meeting' | string;
}

export function parseLinkContent(content?: string): ParsedLinkCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[链接卡]')) {
    try {
      const raw = JSON.parse(t.slice('[链接卡]'.length));
      return {
        title: String(raw.title || '分享链接'),
        des: raw.des || undefined,
        url: raw.url || undefined,
        thumb: proxyWechatCdnUrl(raw.thumb) || undefined,
        source: raw.source || undefined,
        kind: raw.kind || 'web',
      };
    } catch {
      return { title: '分享链接', kind: 'web' };
    }
  }
  if (t.startsWith('[链接]')) {
    const body = t.replace(/^\[链接\]\s*/, '').trim();
    const kind = body.includes('腾讯会议') || t.includes('腾讯会议') ? 'meeting' : 'web';
    return { title: body.split('\n')[0] || '分享链接', des: body.includes('\n') ? body.split('\n').slice(1).join('\n') : undefined, kind };
  }
  return null;
}

interface WechatLinkCardProps {
  content?: string;
  isSelf?: boolean;
}

/** 公众号 / 网页分享链接卡 */
export const WechatLinkCard: Component<WechatLinkCardProps> = (props) => {
  const card = () => parseLinkContent(props.content);
  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div
          class="w-[230px] rounded-xl bg-white border border-[#e5e7eb] text-left shadow-xs select-none cursor-pointer hover:border-[var(--brand)] transition-colors"
          onClick={() => { if (c().url) openWebpagePreview(c().url!, c().title); }}
        >
          <Show when={c().thumb}>
            <div class="w-full h-[110px] bg-[#f3f4f6] overflow-hidden rounded-t-xl">
              <Image src={c().thumb!} alt={c().title} fit="cover" class="w-full h-full" radius="none" />
            </div>
          </Show>
          <div class="px-2.5 py-2 flex flex-col gap-1">
            <span class="text-xs font-semibold text-gray-900 line-clamp-2 leading-snug">{c().title}</span>
            <Show when={c().des}>
              <span class="text-[10px] text-gray-500 line-clamp-2">{c().des}</span>
            </Show>
            <div class="flex items-center gap-1 pt-1 border-t border-gray-100 mt-0.5">
              <span class={[
                'text-[11px] shrink-0 text-[var(--brand)]',
                c().kind === 'mp' ? 'i-carbon-logo-wechat' : c().kind === 'meeting' ? 'i-carbon-video-chat' : 'i-carbon-link',
              ]} />
              <span class="text-[10px] text-gray-500 truncate">
                {c().source || (c().kind === 'mp' ? '公众号' : c().kind === 'meeting' ? '腾讯会议' : c().kind === 'text' ? '分享' : '网页链接')}
              </span>
            </div>
          </div>
        </div>
      )}
    </Show>
  );
};
