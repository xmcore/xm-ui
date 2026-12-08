import { Component, For, Show, createSignal } from 'solid-js';
import { Dialog } from '../Dialog';

export interface ParsedChatRecordCard {
  title: string;
  count: number;
  preview: string[];
}

export function parseChatRecordContent(content?: string): ParsedChatRecordCard | null {
  const t = (content || '').trim();
  if (t.startsWith('[聊天记录卡]')) {
    try {
      const raw = JSON.parse(t.slice('[聊天记录卡]'.length));
      const preview = Array.isArray(raw.preview) ? raw.preview.map((x: any) => String(x)) : [];
      return { title: String(raw.title || '聊天记录'), count: Number(raw.count || preview.length), preview };
    } catch {
      return { title: '聊天记录', count: 0, preview: [] };
    }
  }
  if (t.startsWith('[聊天记录]')) {
    return { title: t.replace(/^\[聊天记录\]\s*/, '').trim() || '聊天记录', count: 0, preview: [] };
  }
  return null;
}

interface WechatChatRecordCardProps {
  content?: string;
  isSelf?: boolean;
}

/** 合并转发摘要卡 + Dialog 展开 */
export const WechatChatRecordCard: Component<WechatChatRecordCardProps> = (props) => {
  const [open, setOpen] = createSignal(false);
  const card = () => parseChatRecordContent(props.content);

  return (
    <>
      <Show when={card()} fallback={<span>{props.content}</span>}>
        {(c) => (
          <div
            class="w-[230px] rounded-xl bg-white border border-[#e5e7eb] shadow-xs text-left select-none cursor-pointer hover:border-[var(--brand)] transition-colors"
            onClick={() => setOpen(true)}
          >
            <div class="px-2.5 py-2 border-b border-gray-100 flex items-center gap-1.5">
              <span class="i-carbon-catalog text-[var(--brand)] text-sm" />
              <span class="text-xs font-semibold text-gray-900 truncate">{c().title}</span>
            </div>
            <div class="px-2.5 py-2 space-y-1 min-h-[48px]">
              <Show when={c().preview.length > 0} fallback={<span class="text-[10px] text-gray-400">点击查看聊天记录</span>}>
                <For keyed={false} each={c().preview.slice(0, 3)}>
                  {(line) => <div class="text-[11px] text-gray-600 truncate">{line()}</div>}
                </For>
              </Show>
            </div>
            <div class="px-2.5 py-1.5 border-t border-gray-100 text-[10px] text-gray-400">
              聊天记录{c().count > 0 ? ` · ${c().count} 条摘要` : ''}
            </div>
          </div>
        )}
      </Show>

      <Dialog
        open={open()}
        title={card()?.title || '聊天记录'}
        width="480px"
        onClose={() => setOpen(false)}
        cancelText="关闭"
        onCancel={() => setOpen(false)}
      >
        <div class="space-y-2 max-h-[50vh] overflow-y-auto">
          <For keyed={false} each={card()?.preview || []}>
            {(line) => (
              <div class="text-xs text-gray-700 leading-relaxed px-2 py-1.5 rounded-lg bg-[#f9fafb] border border-gray-100">
                {line()}
              </div>
            )}
          </For>
          <Show when={(card()?.preview || []).length === 0}>
            <div class="text-xs text-gray-400 text-center py-6">暂无摘要内容</div>
          </Show>
        </div>
      </Dialog>
    </>
  );
};
