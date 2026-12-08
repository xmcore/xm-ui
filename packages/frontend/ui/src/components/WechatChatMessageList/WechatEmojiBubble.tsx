import { Component, Show } from 'solid-js';
import { Image } from '../Image';
import { proxyWechatCdnUrl } from './wechatBubbleUtils';
import { glyphForWechatBracket, isBracketOnlyEmojiMessage } from './wechatBracketEmojiMap';
import { normalizeWechatInboundDisplay } from './wechatDisplayText';

export interface ParsedEmojiCard {
  cdn?: string;
  md5?: string;
}

/** 兼容微信真机 `cdnurl = "..."`（等号两侧空白） */
function extractXmlAttr(xml: string, name: string): string {
  const re = new RegExp(`${name}\\s*=\\s*["']([^"']+)["']`, 'i');
  const m = xml.match(re);
  return m?.[1]?.replace(/&amp;/g, '&').trim() || '';
}

export function parseEmojiContent(content?: string): ParsedEmojiCard | null {
  const t = (content || '').trim();
  const explicit = t.match(/\[表情:\s*([^\]]+)\]/);
  if (explicit) {
    const rawUrl = explicit[1].trim();
    // 后端已物化的本地直链无需再套 proxy
    if (rawUrl.startsWith('/api/chat/media/chat_emoji_') || rawUrl.startsWith('/api/chat/media/proxy')) {
      return { cdn: rawUrl };
    }
    return { cdn: proxyWechatCdnUrl(rawUrl) || rawUrl };
  }
  if (t.startsWith('[表情卡]')) {
    try {
      const raw = JSON.parse(t.slice('[表情卡]'.length));
      // GIF/wxgf 场景优先本地物化直链；原始 CDN 按 cdn→thumb→extern 回退
      const rawUrl = raw.cdn || raw.cdnurl || raw.thumb || raw.thumburl || raw.extern_url || raw.externurl || raw.encrypt || raw.encrypturl || '';
      const cdn = rawUrl.startsWith('/api/chat/media/')
        ? rawUrl
        : (proxyWechatCdnUrl(rawUrl) || undefined);
      return { cdn, md5: raw.md5 || undefined };
    } catch {
      return {};
    }
  }
  // 兜底：若仍残留原始 <emoji ...> XML（未走后端格式化），前端当场抽出 CDN
  if (t.includes('<emoji')) {
    const cdn = proxyWechatCdnUrl(
      extractXmlAttr(t, 'cdnurl')
      || extractXmlAttr(t, 'thumburl')
      || extractXmlAttr(t, 'encrypturl')
      || extractXmlAttr(t, 'externurl')
    ) || undefined;
    const md5 = extractXmlAttr(t, 'md5') || extractXmlAttr(t, 'androidmd5') || undefined;
    if (cdn || md5) return { cdn, md5 };
  }
  if (t === '[动画表情]' || t.startsWith('[动画表情]')) {
    return {};
  }
  return null;
}

interface WechatEmojiBubbleProps {
  content?: string;
  isSelf?: boolean;
  /** 接入会话画廊（照片+表情可左右切换）；未传时仍单图预览 */
  onPreview?: (url: string) => void;
}

/** 动画表情气泡 — CDN 经媒体代理；无图时展示语义占位 */
export const WechatEmojiBubble: Component<WechatEmojiBubbleProps> = (props) => {
  const display = () => normalizeWechatInboundDisplay(props.content);
  const bracketGlyph = () => glyphForWechatBracket(display());
  const card = () => parseEmojiContent(display());
  const bracketOnly = () => isBracketOnlyEmojiMessage(display());
  return (
    <Show
      when={bracketGlyph()}
      fallback={
        <Show when={card()} fallback={<span>{display()}</span>}>
          {(c) => (
            <Show
              when={c().cdn}
              fallback={
                <div class="inline-flex items-center gap-1.5 py-1.5 px-2.5 rounded-xl bg-white border border-[#e5e7eb] text-xs text-[var(--text-secondary)] shadow-xs">
                  <span class="i-carbon-face-satisfied text-base text-[var(--brand)]" />
                  动画表情
                </div>
              }
            >
              <div
                class="w-[120px] h-[120px] rounded-xl overflow-hidden bg-transparent cursor-pointer"
                onClick={(e) => {
                  if (!props.onPreview || !c().cdn) return;
                  e.stopPropagation();
                  props.onPreview(c().cdn!);
                }}
              >
                <Image
                  src={c().cdn!}
                  alt="表情"
                  fit="contain"
                  class="w-full h-full pointer-events-none"
                  radius="lg"
                  preview={!props.onPreview}
                  previewTitle="表情"
                  fallbackIcon="i-carbon-face-satisfied"
                  fallbackText="动画表情"
                />
              </div>
            </Show>
          )}
        </Show>
      }
    >
      {(g) => (
        <span
          class={bracketOnly() ? 'text-[52px] leading-none select-none' : 'text-[22px] leading-none select-none align-middle'}
          title={display()}
        >
          {g()}
        </span>
      )}
    </Show>
  );
};
