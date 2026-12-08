import { Component, For, createMemo } from 'solid-js';

/** 合并片段与关键词，去空去重并按长度降序排列（长片段优先匹配） */
export function buildHighlightKeywords(
  highlightText?: string,
  highlightKeywords?: string[],
): string[] {
  const list: string[] = [];
  const snippet = (highlightText || '').trim();
  if (snippet) list.push(snippet);
  for (const kw of highlightKeywords || []) {
    const t = (kw || '').trim();
    if (t && !list.includes(t)) list.push(t);
  }
  return list.sort((a, b) => b.length - a.length);
}

/** 将文本按关键词拆分为高亮与普通片段 */
export function splitHighlightSegments(
  text: string,
  keywords: string[],
): { text: string; hit: boolean }[] {
  if (!text || keywords.length === 0) return [{ text, hit: false }];
  const escaped = keywords
    .filter(Boolean)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (escaped.length === 0) return [{ text, hit: false }];
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);
  return parts
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      hit: keywords.some((k) => k.toLowerCase() === part.toLowerCase()),
    }));
}

/** 自动滚动到容器内首个高亮标记 */
export function scrollToFirstHighlight(
  container: HTMLElement | undefined,
  enabled?: boolean,
): void {
  if (!container || enabled === false) return;
  const run = () => {
    const target = container.querySelector<HTMLElement>('[data-fp-highlight="true"]');
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  requestAnimationFrame(() => setTimeout(run, 60));
}

export const FilePreviewHighlightText: Component<{
  text: string;
  highlightText?: string;
  highlightKeywords?: string[];
}> = (props) => {
  const keywords = createMemo(() =>
    buildHighlightKeywords(props.highlightText, props.highlightKeywords),
  );
  const segments = createMemo(() => splitHighlightSegments(props.text || '', keywords()));

  return (
    <For keyed={false} each={segments()}>
      {(seg) =>
        seg().hit ? (
          <mark
            data-fp-highlight="true"
            class="rounded bg-[rgba(var(--brand-rgb),0.2)] px-0.5 font-semibold text-[var(--text-primary)] ring-1 ring-inset ring-[rgba(var(--brand-rgb),0.35)]"
          >
            {seg().text}
          </mark>
        ) : (
          <>{seg().text}</>
        )
      }
    </For>
  );
};
