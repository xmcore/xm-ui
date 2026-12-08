import { type Component, Show, createMemo } from 'solid-js';
import { Button } from '../Button';
import { Dialog } from '../Dialog';
import { Empty } from '../Empty';
import { InlineLoading } from '../InlineLoading';
import { TraceOverview } from './TraceOverview';
import { TraceEvidenceList } from './TraceEvidenceList';
import type {
  ReplyTraceDialogProps,
  TraceLocatePayload,
  ReplyTrace,
  ReplyTraceCitation,
  ReplyTraceCandidate,
  ReplyTraceInjectedDoc,
  ReplyTraceWebSource,
} from './types';

export type {
  ReplyTraceDialogProps,
  TraceLocatePayload,
  ReplyTrace,
  ReplyTraceCitation,
  ReplyTraceCandidate,
  ReplyTraceInjectedDoc,
  ReplyTraceWebSource,
};

export const ReplyTraceDialog: Component<ReplyTraceDialogProps> = (props) => {
  const density = createMemo(() => {
    const trace = props.trace;
    if (!trace) return 0;
    return (trace.citations?.length || 0) + (trace.injected_docs?.length || 0) + (trace.web_sources?.length || 0);
  });
  const fullScreen = createMemo(() => props.fullScreen ?? density() >= 6);
  const canSettle = createMemo(() => {
    const trace = props.trace;
    return Boolean(trace && trace.status === 'success'
      && !(trace.citations || []).some((item) => item.kind === 'hit' || (item.score || 0) >= 0.32));
  });

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      onCancel={props.onClose}
      title="回复溯源"
      description="查看这条自动回复命中的知识、相近候选与注入文档"
      width="640px"
      size="lg"
      fullScreen={fullScreen()}
      footer={(
        <div class="flex items-center justify-end gap-2 w-full">
          <Show when={canSettle() || props.settled}>
            <Button
              variant="secondary"
              size="sm"
              loading={props.settling}
              disabled={props.settled || !props.onSettle}
              onClick={() => props.onSettle?.()}
            >
              {props.settled ? '已加入待审' : '沉淀为知识'}
            </Button>
          </Show>
          <Button variant="primary" size="sm" onClick={props.onClose}>关闭</Button>
        </div>
      )}
    >
      <Show when={!props.loading} fallback={<InlineLoading message="正在读取这条回复的溯源…" />}>
        <Show
          when={!props.error}
          fallback={
            <Empty
              compact
              icon="i-carbon-warning-alt"
              description={props.error || '溯源读取失败'}
              subtitle="可以关闭后重试，或稍后从消息气泡再次打开"
            />
          }
        >
          <Show
            when={props.trace}
            fallback={
              <Empty
                compact
                icon="i-carbon-search"
                description="没有可展示的溯源记录"
                subtitle="这条回复可能发生在溯源接入之前"
              />
            }
          >
            <div class="flex flex-col gap-4">
              <TraceOverview
                trace={props.trace!}
                sessionAvatar={props.sessionAvatar}
                retrying={props.retrying}
                onRetry={props.onRetry}
              />
              <TraceEvidenceList trace={props.trace!} usageCounts={props.usageCounts} onLocate={props.onLocate} />
              <Show when={canSettle() || props.settled}>
                <div class="rounded-lg border border-[rgba(var(--brand-rgb),0.2)] bg-[var(--brand-10)] px-3 py-2 text-xs text-[var(--text-secondary)]">
                  {props.settled ? '已加入待审，审核通过后即可被后续回复引用。' : '该回复未命中知识库，可沉淀为待审知识；审核通过后即可参与后续匹配。'}
                </div>
              </Show>
            </div>
          </Show>
        </Show>
      </Show>
    </Dialog>
  );
};

export default ReplyTraceDialog;
