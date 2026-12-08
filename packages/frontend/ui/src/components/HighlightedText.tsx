import { Component, For, createMemo } from 'solid-js';

/**
 * HighlightedText — 关键词高亮文本
 * 命中词统一使用品牌令牌浅底 + 品牌字色，正则元字符自动转义；
 * 未传关键词（或全部为空白）时按原样输出，不改变任何视觉。
 */
export interface HighlightedTextProps {
  /** 原始文本 */
  text?: string | null;
  /** 需要高亮的关键词（大小写不敏感、去重、长词优先） */
  keywords?: (string | null | undefined)[] | null;
  /** 外层容器 class */
  class?: string;
  /** 命中片段 class（默认品牌浅底 + 品牌字色） */
  hitClass?: string;
}

interface TextSegment {
  value: string;
  hit: boolean;
}

const DEFAULT_HIT_CLASS = 'rounded px-0.5 bg-[var(--brand-10)] text-[var(--brand)]';
const DEFAULT_WRAPPER_CLASS = 'break-words';

/** 转义正则元字符，避免关键词里的 . * + ? 等被当成语法 */
export function escapeHighlightRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeKeywords(keywords?: (string | null | undefined)[] | null): string[] {
  if (!keywords || keywords.length === 0) return [];
  const set = new Set<string>();
  for (const raw of keywords) {
    const word = (raw || '').trim();
    if (word) set.add(word);
  }
  return Array.from(set).sort((a, b) => b.length - a.length);
}

function buildSegments(text: string, words: string[]): TextSegment[] {
  if (!text) return [];
  if (words.length === 0) return [{ value: text, hit: false }];
  let pattern: RegExp;
  try {
    pattern = new RegExp(`(${words.map(escapeHighlightRegExp).join('|')})`, 'gi');
  } catch {
    return [{ value: text, hit: false }];
  }
  const hitSet = new Set(words.map((word) => word.toLowerCase()));
  const segments: TextSegment[] = [];
  let cursor = 0;
  let matched: RegExpExecArray | null = pattern.exec(text);
  while (matched !== null) {
    if (matched.index > cursor) {
      segments.push({ value: text.slice(cursor, matched.index), hit: false });
    }
    segments.push({ value: matched[0], hit: hitSet.has(matched[0].toLowerCase()) });
    cursor = matched.index + matched[0].length;
    if (matched[0].length === 0) pattern.lastIndex += 1;
    matched = pattern.exec(text);
  }
  if (cursor < text.length) segments.push({ value: text.slice(cursor), hit: false });
  return segments;
}

export const HighlightedText: Component<HighlightedTextProps> = (props) => {
  const words = createMemo(() => normalizeKeywords(props.keywords));
  const segments = createMemo(() => buildSegments(props.text || '', words()));

  return (
    <span class={props.class || DEFAULT_WRAPPER_CLASS}>
      <For keyed={false} each={segments()}>
        {(segment) => (
          <span class={segment().hit ? props.hitClass || DEFAULT_HIT_CLASS : undefined}>
            {segment().value}
          </span>
        )}
      </For>
    </span>
  );
};

export default HighlightedText;
