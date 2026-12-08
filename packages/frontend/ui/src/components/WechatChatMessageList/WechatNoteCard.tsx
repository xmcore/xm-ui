import { Component, Show } from 'solid-js';

export interface ParsedNoteCard {
  title: string;
  des?: string;
  kind?: string;
}

export function parseNoteContent(content?: string): ParsedNoteCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[笔记卡]')) {
    try {
      const raw = JSON.parse(t.slice('[笔记卡]'.length));
      return { title: String(raw.title || '笔记'), des: raw.des || undefined, kind: raw.kind || 'note' };
    } catch {
      return { title: '笔记' };
    }
  }
  return null;
}

interface WechatNoteCardProps {
  content?: string;
  isSelf?: boolean;
}

/** 笔记 / 接龙轻量信息卡 */
export const WechatNoteCard: Component<WechatNoteCardProps> = (props) => {
  const card = () => parseNoteContent(props.content);
  return (
    <Show when={card()} fallback={<span>{props.content}</span>}>
      {(c) => (
        <div class="w-[220px] rounded-xl bg-white border border-[#e5e7eb] shadow-xs px-2.5 py-2 text-left select-none">
          <div class="flex items-center gap-1.5 mb-1">
            <span class={c().kind === 'solitaire' ? 'i-carbon-list-checked text-[var(--brand)]' : 'i-carbon-notebook text-[var(--brand)]'} />
            <span class="text-xs font-semibold text-gray-900 truncate">{c().title}</span>
          </div>
          <Show when={c().des}>
            <div class="text-[10px] text-gray-500 line-clamp-3 leading-relaxed">{c().des}</div>
          </Show>
          <div class="text-[10px] text-gray-400 mt-1.5">
            {c().kind === 'solitaire' ? '群接龙' : '笔记'}
          </div>
        </div>
      )}
    </Show>
  );
};
