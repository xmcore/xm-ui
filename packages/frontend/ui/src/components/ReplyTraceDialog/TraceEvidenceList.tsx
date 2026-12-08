import { Component, For, Show, createMemo, createSignal } from 'solid-js';
import { Collapse, CollapsePanel } from '../Collapse';
import { Empty } from '../Empty';
import { filePreview } from '../FilePreview';
import { HighlightedText } from '../HighlightedText';
import { Tag } from '../Tag';
import type {
  ReplyTrace,
  ReplyTraceCandidate,
  ReplyTraceCitation,
  ReplyTraceInjectedDoc,
  ReplyTraceWebSource,
  TraceLocatePayload,
} from './types';

interface TraceEvidenceListProps {
  trace: ReplyTrace;
  usageCounts?: Record<number, number>;
  onLocate?: (payload: TraceLocatePayload) => void;
}

function scoreLabel(score?: number): string {
  return `${Math.round((Number(score) || 0) * 100)}%`;
}

export const TraceEvidenceList: Component<TraceEvidenceListProps> = (props) => {
  const [selectedKey, setSelectedKey] = createSignal('');
  const locate = (key: string, payload: TraceLocatePayload) => {
    setSelectedKey(key);
    props.onLocate?.(payload);
  };
  const citations = createMemo<ReplyTraceCitation[]>(() => props.trace.citations || []);
  const candidates = createMemo<ReplyTraceCandidate[]>(() => props.trace.candidates || []);
  const docs = createMemo<ReplyTraceInjectedDoc[]>(() => props.trace.injected_docs || []);
  const webSources = createMemo<ReplyTraceWebSource[]>(() => props.trace.web_sources || []);
  const matched = createMemo(() => citations().length > 0);
  const emptyAll = createMemo(
    () =>
      citations().length === 0 &&
      candidates().length === 0 &&
      docs().length === 0 &&
      webSources().length === 0,
  );
  const usageOf = (citation: ReplyTraceCitation): number | undefined => {
    const id = Number(citation.entry_id) || 0;
    return id > 0 ? props.usageCounts?.[id] : undefined;
  };

  return (
    <div class="flex flex-col gap-3">
      <Show
        when={!emptyAll()}
        fallback={
          <Empty
            compact
            icon="i-carbon-catalog"
            description="这条回复没有采集到知识依据"
            subtitle="模型当时未命中知识库，也没有注入文档段落或搜索来源"
          />
        }
      >
        <section class="flex flex-col gap-1.5">
          <div class="flex items-center gap-1.5 text-[12px] font-bold text-[var(--text-primary)]">
            <span class="i-carbon-document text-[var(--brand)] text-sm" />
            <span>命中知识</span>
            <Tag type={matched() ? 'brand' : 'default'} size="xs">{citations().length} 条</Tag>
          </div>
          <Show
            when={matched()}
            fallback={<div class="text-[11px] text-[var(--text-muted)] px-0.5">这条回复没有命中知识库条目</div>}
          >
            <div class="flex flex-col gap-1.5 max-h-[240px] overflow-y-auto pr-1">
              <For keyed={false} each={citations()}>
                {(citation: () => ReplyTraceCitation, index: number) => (
                  <div
                    role="button"
                    tabindex={0}
                    class={[
                      'rounded-lg border bg-[var(--bg-panel)] px-3 py-2 flex flex-col gap-1 cursor-pointer transition-colors',
                      selectedKey() === `citation-${index}`
                        ? 'border-[var(--brand)] ring-1 ring-inset ring-[rgba(var(--brand-rgb),0.25)]'
                        : 'border-[var(--border-subtle)] hover:border-[rgba(var(--brand-rgb),0.3)]',
                    ].join(' ')}
                    onClick={() => locate(`citation-${index}`, { kind: 'citation', index, entryId: Number(citation().entry_id) || undefined })}
                    onKeyDown={(event: KeyboardEvent) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        locate(`citation-${index}`, { kind: 'citation', index, entryId: Number(citation().entry_id) || undefined });
                      }
                    }}
                  >
                    <div class="flex flex-wrap items-center gap-1">
                      <Tag type="brand" size="xs">自进化知识</Tag>
                      <Tag type="default" size="xs">相似度 {scoreLabel(citation().score)}</Tag>
                      <Show when={usageOf(citation()) != null}>
                        <Tag type="brand" size="xs">被引用 {usageOf(citation())} 次</Tag>
                      </Show>
                      <Show when={citation().kind === 'near_miss'}>
                        <Tag type="warning" size="xs">近似未命中</Tag>
                      </Show>
                      <span class="ml-auto text-[10px] text-[var(--text-muted)]">第 {citation().rank || index + 1} 名</span>
                    </div>
                    <div class="text-[12px] font-medium text-[var(--text-primary)] break-words">
                      <HighlightedText text={citation().question} />
                    </div>
                    <Show when={citation().answer_excerpt}>
                      <div class="text-[11px] text-[var(--text-secondary)] leading-relaxed break-words">
                        <HighlightedText text={citation().answer_excerpt} />
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </section>

        <Show when={!matched() && candidates().length > 0}>
          <section class="flex flex-col gap-1.5">
            <div class="text-[11px] text-[var(--text-muted)] px-0.5">未命中知识库，以下为相近候选</div>
            <div class="flex flex-col gap-1.5 max-h-[180px] overflow-y-auto pr-1">
              <For keyed={false} each={candidates()}>
                {(candidate: () => ReplyTraceCandidate, index: number) => (
                  <div
                    role="button"
                    tabindex={0}
                    class={[
                      'rounded-lg border border-dashed bg-[var(--bg-panel)] px-3 py-2 flex flex-col gap-1 cursor-pointer transition-colors',
                      selectedKey() === `candidate-${index}`
                        ? 'border-[var(--brand)] ring-1 ring-inset ring-[rgba(var(--brand-rgb),0.25)]'
                        : 'border-[var(--border-subtle)] hover:border-[rgba(var(--brand-rgb),0.3)]',
                    ].join(' ')}
                    onClick={() => locate(`candidate-${index}`, { kind: 'candidate', index, entryId: Number(candidate().entry_id) || undefined })}
                    onKeyDown={(event: KeyboardEvent) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        locate(`candidate-${index}`, { kind: 'candidate', index, entryId: Number(candidate().entry_id) || undefined });
                      }
                    }}
                  >
                    <div class="flex flex-wrap items-center gap-1">
                      <Tag type="default" size="xs">相似度 {scoreLabel(candidate().score)}</Tag>
                      <span class="ml-auto text-[10px] text-[var(--text-muted)]">第 {candidate().rank || index + 1} 名</span>
                    </div>
                    <div class="text-[11px] text-[var(--text-primary)] break-words">
                      <HighlightedText text={candidate().question} />
                    </div>
                    <Show when={candidate().answer_excerpt}>
                      <div class="text-[10px] text-[var(--text-secondary)] break-words">
                        <HighlightedText text={candidate().answer_excerpt} />
                      </div>
                    </Show>
                  </div>
                )}
              </For>
            </div>
          </section>
        </Show>

        <Show when={docs().length > 0}>
          <Collapse defaultActiveKey={docs().length <= 2 ? ['injected-docs'] : []}>
            <CollapsePanel
              key="injected-docs"
              header={
                <span class="flex items-center gap-1.5 text-[12px] font-medium text-[var(--text-primary)]">
                  <span class="i-carbon-notebook text-[var(--brand)] text-sm" />
                  注入文档
                  <Tag type="brand" size="xs">{docs().length} 段</Tag>
                </span>
              }
            >
              <div class="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
                <For keyed={false} each={docs()}>
                  {(doc: () => ReplyTraceInjectedDoc, index: number) => (
                    <div
                      role="button"
                      tabindex={0}
                      class={[
                        'rounded-md border bg-[var(--bg-card)] px-2.5 py-2 flex flex-col gap-1 cursor-pointer transition-colors',
                        selectedKey() === `doc-${index}`
                          ? 'border-[var(--brand)] ring-1 ring-inset ring-[rgba(var(--brand-rgb),0.25)]'
                          : 'border-[var(--border-subtle)] hover:border-[rgba(var(--brand-rgb),0.3)]',
                      ].join(' ')}
                      onClick={() => locate(`doc-${index}`, { kind: 'doc', index, doc: doc() })}
                      onKeyDown={(event: KeyboardEvent) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          locate(`doc-${index}`, { kind: 'doc', index, doc: doc() });
                        }
                      }}
                    >
                      <div class="flex flex-wrap items-center gap-1">
                        <span class="text-[11px] font-bold text-[var(--text-primary)] break-all">
                          {doc().name || doc().source_id || '未命名文档'}
                        </span>
                        <Show when={doc().kind}><Tag type="default" size="xs">{doc().kind}</Tag></Show>
                        <Show when={(doc().paragraph_index ?? -1) >= 0}>
                          <Tag type="default" size="xs">第 {(doc().paragraph_index ?? 0) + 1} 段</Tag>
                        </Show>
                      </div>
                      <div class="text-[11px] text-[var(--text-secondary)] leading-relaxed break-words">
                        <HighlightedText text={doc().snippet} keywords={doc().matched_terms || []} />
                      </div>
                    </div>
                  )}
                </For>
              </div>
            </CollapsePanel>
          </Collapse>
        </Show>

        <Show when={webSources().length > 0}>
          <section class="flex flex-col gap-1.5">
            <div class="flex items-center gap-1.5 text-[12px] font-bold text-[var(--text-primary)]">
              <span class="i-carbon-globe text-[var(--brand)] text-sm" />
              <span>搜索来源</span>
              <Tag type="brand" size="xs">{webSources().length} 条</Tag>
            </div>
            <div class="flex flex-col gap-1.5 max-h-[220px] overflow-y-auto pr-1">
              <For keyed={false} each={webSources()}>
                {(src: () => ReplyTraceWebSource, index: number) => (
                  <div
                    role="button"
                    tabindex={0}
                    class={[
                      'rounded-lg border bg-[var(--bg-panel)] px-3 py-2 flex flex-col gap-1 cursor-pointer transition-colors',
                      selectedKey() === `web-${index}`
                        ? 'border-[var(--brand)] ring-1 ring-inset ring-[rgba(var(--brand-rgb),0.25)]'
                        : 'border-[var(--border-subtle)] hover:border-[rgba(var(--brand-rgb),0.3)]',
                    ].join(' ')}
                    onClick={() => {
                      locate(`web-${index}`, { kind: 'web', index, webSource: src() });
                      if (!props.onLocate && src().url) {
                        filePreview.open({
                          url: src().url,
                          filename: src().title || src().domain || '搜索来源详情',
                          fileType: 'webpage',
                        });
                      }
                    }}
                    onKeyDown={(event: KeyboardEvent) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        locate(`web-${index}`, { kind: 'web', index, webSource: src() });
                      }
                    }}
                  >
                    <div class="flex flex-wrap items-center gap-1.5">
                      <Tag type="default" size="xs">{src().domain || '网页来源'}</Tag>
                      <span class="text-[12px] font-medium text-[var(--text-primary)] truncate flex-1">
                        {src().title || src().url}
                      </span>
                      <span class="i-carbon-launch text-xs text-[var(--text-muted)] shrink-0" />
                    </div>
                    <Show when={src().snippet}>
                      <div class="text-[11px] text-[var(--text-secondary)] leading-relaxed break-words">
                        {src().snippet}
                      </div>
                    </Show>
                    <div class="text-[10px] text-[var(--text-muted)] truncate">{src().url}</div>
                  </div>
                )}
              </For>
            </div>
          </section>
        </Show>
      </Show>
    </div>
  );
};

export default TraceEvidenceList;
