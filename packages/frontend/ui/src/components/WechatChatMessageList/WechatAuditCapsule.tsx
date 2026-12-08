import { Component, Show } from 'solid-js';
import { toast } from '../Toast';
import type { WechatChatMessageItem } from './types';
import { writeSystemClipboardText } from '@xmcore/utils'

interface WechatAuditCapsuleProps {
  meta: NonNullable<WechatChatMessageItem['auditMeta']>;
}

/** 企业审计微型信息胶囊 */
export const WechatAuditCapsule: Component<WechatAuditCapsuleProps> = (props) => {
  const copyTraceId = (traceId: string) => {
      writeSystemClipboardText(traceId);
      toast.success('已复制 Trace ID 到剪贴板');
    
  };

  return (
    <div class="mt-1 flex flex-wrap items-center gap-1.5 text-[9.5px] text-[var(--text-muted)] bg-[var(--bg-card)] px-2 py-0.5 rounded-md border border-[var(--border-subtle)]">
      <Show when={props.meta.actionLabel}>
        <span class="font-semibold text-[var(--brand)]">{props.meta.actionLabel}</span>
      </Show>
      <Show when={props.meta.device}>
        <span>设备: {props.meta.device}</span>
      </Show>
      <Show when={props.meta.ip}>
        <span>IP: {props.meta.ip}</span>
      </Show>
      <Show when={props.meta.riskLevel && props.meta.riskLevel !== 'normal'}>
        <span class="text-rose-500 font-bold">高危风险</span>
      </Show>
      <Show when={props.meta.traceId}>
        <span
          class="text-[var(--text-muted)] hover:text-[var(--brand)] cursor-pointer underline flex items-center gap-0.5"
          onClick={() => copyTraceId(props.meta.traceId!)}
          title="点击复制 TraceID"
        >
          <span>Trace</span>
          <span class="i-carbon-copy text-[8px]" />
        </span>
      </Show>
    </div>
  );
};
