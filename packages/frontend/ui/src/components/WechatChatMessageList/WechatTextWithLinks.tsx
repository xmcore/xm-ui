import { For, type Component } from 'solid-js';
import { openWebpagePreview } from '../FilePreview';
import { normalizeWechatInboundDisplay } from './wechatDisplayText';
import { splitBracketEmojiTokens } from './wechatBracketEmojiMap';

/** 识别 http(s) 与裸 www. 链接；尾部中文标点剥离 */
const URL_RE = /(https?:\/\/[^\s<>"'{}|\\^`[\]]+|www\.[^\s<>"'{}|\\^`[\]]+)/gi;
const MENTION_RE = /(@[\u4e00-\u9fa5\w·-]+)/g;

function trimTrailingPunct(raw: string): { url: string; trail: string } {
  let url = raw;
  let trail = '';
  while (/[),.，。！？；：、》」』】)]$/.test(url)) {
    trail = url.slice(-1) + trail;
    url = url.slice(0, -1);
  }
  return { url, trail };
}

function splitTextWithUrls(text: string): Array<{ kind: 'text' | 'url'; value: string }> {
  if (!text) return [];
  const parts: Array<{ kind: 'text' | 'url'; value: string }> = [];
  let last = 0;
  const re = new RegExp(URL_RE.source, URL_RE.flags);
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) != null) {
    if (m.index > last) {
      parts.push({ kind: 'text', value: text.slice(last, m.index) });
    }
    const { url, trail } = trimTrailingPunct(m[0]);
    if (url) parts.push({ kind: 'url', value: url });
    if (trail) parts.push({ kind: 'text', value: trail });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ kind: 'text', value: text.slice(last) });
  return parts.length > 0 ? parts : [{ kind: 'text', value: text }];
}

function splitMentions(segment: string): Array<{ kind: 'plain' | 'mention'; value: string }> {
  if (!segment.includes('@')) return [{ kind: 'plain', value: segment }];
  const out: Array<{ kind: 'plain' | 'mention'; value: string }> = [];
  let last = 0;
  const re = new RegExp(MENTION_RE.source, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(segment)) != null) {
    if (m.index > last) out.push({ kind: 'plain', value: segment.slice(last, m.index) });
    out.push({ kind: 'mention', value: m[1] });
    last = m.index + m[0].length;
  }
  if (last < segment.length) out.push({ kind: 'plain', value: segment.slice(last) });
  return out.length ? out : [{ kind: 'plain', value: segment }];
}

const TextSegment: Component<{ value: string }> = (props) => (
  <For each={splitBracketEmojiTokens(props.value)} keyed={false}>
    {(p) => {
      if (p.kind === 'emoji') {
        return <span class="text-[20px] leading-none align-middle mx-px" title={p.value}>{p.value}</span>;
      }
      if (p.kind === 'rawBracket') return <span>{p.value}</span>;
      return (
        <For each={splitMentions(p.value)} keyed={false}>
          {(m) =>
            m.kind === 'mention' ? (
              <span class="text-[#576b95] font-medium">{m.value}</span>
            ) : (
              <span>{m.value}</span>
            )
          }
        </For>
      );
    }}
  </For>
);

export interface WechatTextWithLinksProps {
  text: string;
  isSelf?: boolean;
}

/** 纯文本气泡：剥内部标记、方括号表情、@ 高亮、链接可点 */
export const WechatTextWithLinks: Component<WechatTextWithLinksProps> = (props) => {
  const parts = () => splitTextWithUrls(normalizeWechatInboundDisplay(props.text));
  return (
    <span class="whitespace-pre-wrap break-words">
      <For each={parts()} keyed={false}>
        {(p) =>
          p.kind === 'url' ? (
            <span
              role="link"
              class={[
                'underline underline-offset-2 cursor-pointer break-all',
                'text-[#576b95] hover:opacity-80',
              ]}
              title="点击预览网页"
              onClick={(e) => {
                e.stopPropagation();
                openWebpagePreview(p.value);
              }}
            >
              {p.value}
            </span>
          ) : (
            <TextSegment value={p.value} />
          )
        }
      </For>
    </span>
  );
};