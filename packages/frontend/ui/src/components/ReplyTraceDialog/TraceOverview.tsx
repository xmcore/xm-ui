import { Component, Show, createMemo } from 'solid-js';
import { Avatar } from '../Avatar';
import { Button } from '../Button';
import { Descriptions } from '../Descriptions';
import { Tag, type TagType } from '../Tag';
import type { ReplyTrace } from './types';

interface TraceOverviewProps {
  trace: ReplyTrace;
  sessionAvatar?: string;
  retrying?: boolean;
  onRetry?: () => void;
}

interface StatusMeta {
  label: string;
  type: TagType;
}

const STATUS_META: Record<string, StatusMeta> = {
  success: { label: '发送成功', type: 'brand' },
  failed: { label: '发送失败', type: 'danger' },
  skipped: { label: '已跳过', type: 'default' },
};

function formatTraceTime(sec?: number): string {
  const value = Number(sec) || 0;
  if (value <= 0) return '未知';
  const date = new Date(value * 1000);
  if (Number.isNaN(date.getTime())) return '未知';
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export const TraceOverview: Component<TraceOverviewProps> = (props) => {
  const statusKey = createMemo(() => (props.trace.status || '').trim().toLowerCase());
  const statusMeta = createMemo<StatusMeta>(
    () => STATUS_META[statusKey()] || { label: statusKey() || '未知状态', type: 'default' },
  );
  const failed = createMemo(() => statusKey() === 'failed' || statusKey() === 'error');
  const sessionLabel = createMemo(
    () => props.trace.session_name || props.trace.session_wxid || '未知会话',
  );
  const sessionAvatar = createMemo(
    () => props.sessionAvatar || props.trace.session_avatar || '',
  );
  const items = createMemo(() => [
    {
      key: 'status',
      label: '回复状态',
      value: (
        <Tag type={statusMeta().type} size="sm" dot={statusKey() === 'success'} pulse={false}>
          {statusMeta().label}
        </Tag>
      ),
    },
    {
      key: 'created_at',
      label: '回复时间',
      value: (
        <span class="whitespace-nowrap text-[var(--text-primary)]">
          {formatTraceTime(props.trace.created_at)}
        </span>
      ),
    },
    {
      key: 'session',
      label: '所属会话',
      span: 2,
      value: (
        <div class="flex items-center gap-2 min-w-0">
          <Avatar
            src={sessionAvatar()}
            name={sessionLabel()}
            size={22}
            shape="square"
            bgMode="brand"
            class="shrink-0"
          />
          <span class="truncate text-xs font-medium text-[var(--text-primary)]" title={sessionLabel()}>
            {sessionLabel()}
          </span>
        </div>
      ),
    },
    {
      key: 'trace_id',
      label: '溯源编号',
      span: 2,
      value: (
        <span class="font-mono text-[11px] break-all select-all text-[var(--text-secondary)]">
          {props.trace.trace_id || '未记录'}
        </span>
      ),
    },
  ]);

  return (
    <div class="flex flex-col gap-3">
      <Descriptions items={items()} column={2} size="sm" bordered />
      <Show when={failed()}>
        <div class="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-panel)] px-3 py-2.5 flex flex-col gap-2">
          <div class="flex items-start gap-1.5">
            <span class="i-carbon-warning text-[var(--danger)] text-sm shrink-0 mt-0.5" />
            <div class="min-w-0 flex flex-col gap-1">
              <span class="text-[11px] font-bold text-[var(--text-primary)]">这次回复没有发送成功</span>
              <span class="text-[11px] text-[var(--text-secondary)] break-words whitespace-pre-wrap">
                {props.trace.error_detail || '后端未返回失败原因'}
              </span>
            </div>
          </div>
          <div class="flex justify-end">
            <Button
              variant="primary"
              size="sm"
              loading={props.retrying}
              disabled={!props.onRetry}
              confirmTitle="重新发送这条失败的回复吗？"
              confirmDescription="将按原回复正文重发，不会重新生成内容；重试前会再过一次出站合规校验。"
              confirmOkText="重新发送"
              onConfirm={() => props.onRetry?.()}
            >
              <span class="i-carbon-restart text-[11px] mr-1" />
              重试发送
            </Button>
          </div>
        </div>
      </Show>
    </div>
  );
};

export default TraceOverview;
