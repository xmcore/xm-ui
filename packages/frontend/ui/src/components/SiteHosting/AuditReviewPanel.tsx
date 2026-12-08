import { createSignal, For, Show } from 'solid-js';
import { Button } from '../Button';
import { Tag } from '../Tag';
import { Textarea } from '../Textarea';
import { Timeline, type TimelineItem } from '../Timeline';
import { formatBytes } from '../universalDownloadMeta';

export type AuditStatus = 'draft' | 'pending_review' | 'approved' | 'rejected' | 'offline';
export type AuditActionType = 'approve' | 'reject' | 'takedown';

export interface AuditScanFlag {
  level: 'info' | 'warning' | 'danger';
  code: string;
  message: string;
}

export interface AuditHistoryItem {
  id: string;
  action: string;
  operator: string;
  reason?: string;
  createdAt: string;
}

export interface AuditReviewItem {
  id: string;
  siteName: string;
  slug: string;
  versionLabel: string;
  submitter: string;
  fileCount: number;
  totalBytes: number;
  bundleHash: string;
  status: AuditStatus;
  scanFlags: AuditScanFlag[];
  history: AuditHistoryItem[];
}

export interface AuditReviewPanelProps {
  item: AuditReviewItem | null;
  canReview?: boolean;
  submitting?: boolean;
  onAction?: (action: AuditActionType, reason: string) => void | Promise<void>;
  onPreview?: (item: AuditReviewItem) => void;
  class?: string;
}

const STATUS_META: Record<AuditStatus, { label: string; type: 'default' | 'warning' | 'success' | 'danger' }> = {
  draft: { label: '草稿', type: 'default' },
  pending_review: { label: '待审核', type: 'warning' },
  approved: { label: '已通过上线', type: 'success' },
  rejected: { label: '已驳回', type: 'danger' },
  offline: { label: '已下架', type: 'default' },
};

export function AuditReviewPanel(props: AuditReviewPanelProps) {
  const [reason, setReason] = createSignal('');
  const [errorMsg, setErrorMsg] = createSignal('');

  const submitAction = async (action: AuditActionType) => {
    const trimmed = reason().trim();
    if ((action === 'reject' || action === 'takedown') && !trimmed) {
      setErrorMsg('驳回或下架操作必须填写明确原因');
      return;
    }
    setErrorMsg('');
    await props.onAction?.(action, trimmed || '符合平台规范，审核通过');
    setReason('');
  };

  const timelineItems = (): TimelineItem[] =>
    (props.item?.history ?? []).map((h) => ({
      title: `${h.action} · ${h.operator}`,
      description: h.reason || undefined,
      time: h.createdAt,
      status: h.action.includes('通过') ? 'success' : h.action.includes('驳回') ? 'error' : 'info',
    }));

  return (
    <Show
      when={props.item}
      fallback={
        <div class={['rounded-xl border border-gray-200 bg-white p-6 text-center text-xs text-gray-500', props.class]}>
          请选择一条待审核或已归档的站点版本查看详情
        </div>
      }
    >
      {(current) => {
        const meta = () => STATUS_META[current().status];
        return (
          <div class={['rounded-xl border border-gray-200 bg-white p-4 space-y-4', props.class]}>
            <div class="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-gray-100">
              <div class="space-y-1 min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-sm font-semibold text-gray-900">{current().siteName}</span>
                  <Tag type={meta().type} size="sm">{meta().label}</Tag>
                  <Tag type="brand" size="sm">{current().versionLabel}</Tag>
                </div>
                <div class="text-xs text-gray-500 flex flex-wrap gap-x-3 gap-y-1">
                  <span>短链：/s/{current().slug}</span>
                  <span>提交人：{current().submitter}</span>
                  <span>文件：{current().fileCount} 个（{formatBytes(current().totalBytes)}）</span>
                </div>
                <div class="text-[11px] text-gray-400 font-mono truncate">
                  SHA-256：{current().bundleHash}
                </div>
              </div>
              <Show when={props.onPreview}>
                <Button size="sm" variant="outline" icon="i-carbon-view" onClick={() => props.onPreview?.(current())}>
                  沙盒预览
                </Button>
              </Show>
            </div>

            <div class="space-y-2">
              <div class="text-xs font-medium text-gray-700">机审安全预检结果</div>
              <Show
                when={current().scanFlags.length > 0}
                fallback={
                  <div class="text-xs text-[var(--brand)] bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)] rounded-lg px-3 py-2 flex items-center gap-1.5">
                    <span class="i-carbon-checkmark-filled" />
                    <span>未发现路径穿越、高危脚本或违规外链风险</span>
                  </div>
                }
              >
                <div class="space-y-1.5">
                  <For keyed={false} each={current().scanFlags}>
                    {(flag) => (
                      <div class="flex items-center gap-2 text-xs rounded-lg px-3 py-1.5 bg-gray-50 border border-gray-200">
                        <Tag type={flag().level === 'danger' ? 'danger' : flag().level === 'warning' ? 'warning' : 'default'} size="sm">
                          {flag().code}
                        </Tag>
                        <span class="text-gray-700">{flag().message}</span>
                      </div>
                    )}
                  </For>
                </div>
              </Show>
            </div>

            <Show when={props.canReview}>
              <div class="space-y-2 pt-2 border-t border-gray-100">
                <Textarea
                  label="审核结论与说明"
                  placeholder="通过可留空；驳回或下架时请填写具体整改意见"
                  value={reason()}
                  onInput={(e) => {
                    setReason(e.currentTarget.value);
                    if (errorMsg()) setErrorMsg('');
                  }}
                  rows={2}
                />
                <Show when={errorMsg()}>
                  <div class="text-xs text-red-600">{errorMsg()}</div>
                </Show>
                <div class="flex flex-wrap items-center justify-end gap-2">
                  <Show when={current().status === 'approved'}>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={props.submitting}
                      confirmTitle="确定下架该站点？"
                      confirmDescription="下架后公网访问将立即关闭，用户需重新提交审核。"
                      confirmOkVariant="danger"
                      onConfirm={() => void submitAction('takedown')}
                    >
                      违规下架
                    </Button>
                  </Show>
                  <Show when={current().status === 'pending_review'}>
                    <Button
                      size="sm"
                      variant="outline"
                      loading={props.submitting}
                      onClick={() => void submitAction('reject')}
                    >
                      驳回修改
                    </Button>
                    <Button
                      size="sm"
                      variant="primary"
                      loading={props.submitting}
                      icon="i-carbon-checkmark"
                      onClick={() => void submitAction('approve')}
                    >
                      审核通过并上线
                    </Button>
                  </Show>
                </div>
              </div>
            </Show>

            <Show when={current().history.length > 0}>
              <div class="pt-2 border-t border-gray-100 space-y-2">
                <div class="text-xs font-medium text-gray-700">审核流转记录</div>
                <Timeline items={timelineItems()} />
              </div>
            </Show>
          </div>
        );
      }}
    </Show>
  );
}
