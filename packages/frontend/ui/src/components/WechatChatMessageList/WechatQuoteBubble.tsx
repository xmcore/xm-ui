import { Component, Show } from 'solid-js';

export interface ParsedReferCard {
  text: string;
  refType?: string;
  refContent?: string;
  refSender?: string;
}

export function parseReferContent(content?: string): ParsedReferCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[引用卡]')) {
    try {
      const raw = JSON.parse(t.slice('[引用卡]'.length));
      return {
        text: String(raw.text || ''),
        refType: raw.ref_type ? String(raw.ref_type) : undefined,
        refContent: raw.ref_content ? String(raw.ref_content) : undefined,
        refSender: raw.ref_sender ? String(raw.ref_sender) : undefined,
      };
    } catch {
      return { text: '' };
    }
  }
  if (t.startsWith('[引用]')) {
    return { text: t.replace(/^\[引用\]\s*/, '').trim() };
  }
  return null;
}

interface WechatQuoteBubbleProps {
  content?: string;
  isSelf?: boolean;
}

/** 引用回复气泡：上方引用条 + 正文 */
export const WechatQuoteBubble: Component<WechatQuoteBubbleProps> = (props) => {
  const card = () => parseReferContent(props.content);
  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div class="flex flex-col gap-1.5 min-w-[120px] max-w-[260px] text-left">
          <Show when={c().refContent || c().refSender}>
            <div class={[
              'rounded-lg px-2 py-1.5 text-[11px] leading-snug border-l-2',
              props.isSelf
                ? 'bg-[rgba(0,0,0,0.06)] border-[rgba(0,0,0,0.22)] text-[rgba(25,25,25,0.75)]'
                : 'bg-[#f3f4f6] border-[var(--brand)] text-gray-600',
            ]}>
              <Show when={c().refSender}>
                <div class="font-semibold mb-0.5 opacity-90">{c().refSender}</div>
              </Show>
              <div class="line-clamp-3 break-all">{c().refContent || '[原消息]'}</div>
            </div>
          </Show>
          <div class="text-[14px] leading-relaxed whitespace-pre-wrap break-all text-[#191919]">
            {c().text || ''}
          </div>
        </div>
      )}
    </Show>
  );
};
