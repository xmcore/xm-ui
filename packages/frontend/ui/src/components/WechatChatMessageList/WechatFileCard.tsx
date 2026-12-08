import { Component, Show } from 'solid-js';
import { getFileIconConfig } from './wechatBubbleUtils';

export interface ParsedFileCard {
  title: string;
  size?: string;
  path?: string;
}

export function parseFileCardContent(content?: string): ParsedFileCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[文件卡]')) {
    try {
      const raw = JSON.parse(t.slice('[文件卡]'.length));
      return { title: String(raw.title || '文件'), size: raw.size || undefined, path: raw.path || undefined };
    } catch {
      return { title: '文件' };
    }
  }
  if (t.startsWith('[文件]')) {
    const raw = t.replace(/^\[文件\]\s*/, '').trim();
    const match = raw.match(/^(.*?)(?:\s*\((.*?)\))?$/);
    return { title: match?.[1]?.trim() || raw, size: match?.[2]?.trim() || undefined };
  }
  return null;
}

interface WechatFileCardProps {
  content?: string;
  isSelf?: boolean;
  onOpen?: (file: { name: string; url?: string }) => void;
}

/** 文件消息卡（可点击打开本地/网关路径） */
export const WechatFileCard: Component<WechatFileCardProps> = (props) => {
  const card = () => parseFileCardContent(props.content);
  const ext = () => (card()?.title || '').split('.').pop()?.toLowerCase() || '';
  const cfg = () => getFileIconConfig(ext());

  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div
          class={[
            'flex items-center gap-2.5 p-2 rounded-xl border max-w-[260px] transition-all select-none',
            props.isSelf ? 'bg-[rgba(255,255,255,0.15)] border-[rgba(255,255,255,0.25)] text-white' : 'bg-[#f8fafc] border-gray-200 text-gray-800',
            { 'cursor-pointer hover:border-[var(--brand)]': !!(c().path || props.onOpen) },
          ]}
          onClick={() => {
            if (c().path) window.open(c().path, '_blank', 'noopener,noreferrer');
            props.onOpen?.({ name: c().title, url: c().path });
          }}
        >
          <div class={`p-2 rounded-lg shrink-0 flex items-center justify-center ${props.isSelf ? 'bg-[rgba(255,255,255,0.2)] text-white' : cfg().bg}`}>
            <div class={`${cfg().icon} text-lg`} />
          </div>
          <div class="flex-1 min-w-0 text-left">
            <div class="font-medium text-xs truncate" title={c().title}>{c().title}</div>
            <Show when={c().size}>
              <div class="text-[10px] opacity-75 mt-0.5">{c().size}</div>
            </Show>
          </div>
        </div>
      )}
    </Show>
  );
};
