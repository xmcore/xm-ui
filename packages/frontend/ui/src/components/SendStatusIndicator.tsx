import { Component, Show } from 'solid-js';
import { IconButton } from './IconButton';
import { Tooltip } from './Tooltip';

/**
 * SendStatusIndicator — 自动回复发送状态指示
 * 纯图标形态，不占消息默认布局：业务未传 status 时整个组件不渲染。
 * 失败时可挂一个重试图标按钮（二次确认），其余状态仅展示中文 tooltip。
 */
export type SendStatus = 'sending' | 'success' | 'failed' | 'skipped';

export interface SendStatusIndicatorProps {
  status?: SendStatus | string;
  /** 失败原因的短文案，用于重试二次确认描述 */
  detail?: string;
  /** 重试中（禁用重复点击） */
  retrying?: boolean;
  /** 失败时展示重试入口；不传则只展示状态图标 */
  onRetry?: () => void;
  class?: string;
}

interface StatusMeta {
  icon: string;
  tooltip: string;
  iconClass: string;
}

const STATUS_META: Record<string, StatusMeta> = {
  sending: {
    icon: 'i-carbon-circle-dash animate-spin',
    tooltip: '正在发送这条回复…',
    iconClass: 'text-[var(--brand)]',
  },
  success: {
    icon: 'i-carbon-checkmark-filled',
    tooltip: '回复已发送成功',
    iconClass: 'text-[var(--brand)]',
  },
  failed: {
    icon: 'i-carbon-warning',
    tooltip: '回复发送失败',
    iconClass: '!text-[var(--danger)]',
  },
  skipped: {
    icon: 'i-carbon-skip-forward',
    tooltip: '这条消息已跳过，未自动回复',
    iconClass: 'text-[var(--text-muted)]',
  },
};

/** 后端口径兼容：error/fail 归失败，ok/sent 归成功 */
function normalizeStatus(status?: string): SendStatus | undefined {
  const value = (status || '').trim().toLowerCase();
  if (!value) return undefined;
  if (value === 'sending' || value === 'pending' || value === 'retrying') return 'sending';
  if (value === 'success' || value === 'ok' || value === 'sent') return 'success';
  if (value === 'failed' || value === 'fail' || value === 'error') return 'failed';
  if (value === 'skipped' || value === 'skip') return 'skipped';
  return undefined;
}

export const SendStatusIndicator: Component<SendStatusIndicatorProps> = (props) => {
  const status = () => normalizeStatus(props.status);
  const meta = () => (status() ? STATUS_META[status()!] : undefined);

  return (
    <Show when={meta()}>
      {(current) => (
        <span class={['inline-flex items-center gap-0.5 shrink-0', props.class || ''].join(' ')}>
          <Tooltip content={current().tooltip}>
            <span class={['text-[12px] leading-none', current().icon, current().iconClass].join(' ')} />
          </Tooltip>
          <Show when={status() === 'failed' && props.onRetry}>
            <IconButton
              icon="i-carbon-restart"
              size="xs"
              variant="ghost"
              hoverStyle="brand"
              tooltip="重新发送这条回复"
              loading={props.retrying}
              confirmTitle="重新发送这条回复吗？"
              confirmDescription={props.detail || '将按原回复正文重发，不会重新生成内容。'}
              confirmOkText="重新发送"
              onConfirm={() => props.onRetry?.()}
            />
          </Show>
        </span>
      )}
    </Show>
  );
};

export default SendStatusIndicator;
