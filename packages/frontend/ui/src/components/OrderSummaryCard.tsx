/**
 * OrderSummaryCard — 通用纯视觉订单卡片外壳（订单号 + 状态 + 实付金额 + 底部操作插槽）
 */
import { Component, JSX, Show } from '@xmcore/qore';
import { Tag } from './Tag';

export interface OrderSummaryCardProps {
  orderNo: string;
  createdAtText: string;
  statusLabel: string;
  statusType?: 'brand' | 'neutral' | 'success' | 'warning' | 'danger';
  title: string;
  subtitle?: string;
  quantity: number;
  totalCents: number;
  receiverText?: string;
  footer?: JSX.Element;
  class?: string;
}

export const OrderSummaryCard: Component<OrderSummaryCardProps> = (props) => {
  return (
    <div
      class={[
        'p-4 rounded-xl border border-[#e5e7eb] bg-white space-y-3',
        props.class,
      ]}
    >
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#f3f4f6]">
        <div class="flex items-center gap-2 text-xs text-[var(--text-muted)]">
          <i class="i-carbon-receipt text-sm text-[var(--brand)]" />
          <span class="font-bold text-[var(--text-primary)]">{props.orderNo}</span>
          <span>·</span>
          <span>{props.createdAtText}</span>
        </div>
        <Tag type={props.statusType || 'brand'} size="sm">{props.statusLabel}</Tag>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="space-y-1 min-w-0 flex-1">
          <div class="text-sm font-bold text-[var(--text-primary)] truncate">{props.title}</div>
          <Show when={props.subtitle}>
            <div class="text-xs text-[var(--text-muted)] truncate">{props.subtitle}</div>
          </Show>
          <Show when={props.receiverText}>
            <div class="text-[11px] text-[var(--text-muted)] flex items-center gap-1">
              <i class="i-carbon-location text-xs shrink-0" />
              <span class="truncate">{props.receiverText}</span>
            </div>
          </Show>
        </div>

        <div class="text-right shrink-0">
          <div class="text-xs text-[var(--text-muted)]">共 {props.quantity} 件</div>
          <div class="text-base font-black text-[var(--brand)]">
            ¥{(props.totalCents / 100).toFixed(2)}
          </div>
        </div>
      </div>

      <Show when={props.footer}>
        <div class="flex flex-wrap items-center justify-end gap-2 pt-2.5 border-t border-[#f3f4f6]">
          {props.footer}
        </div>
      </Show>
    </div>
  );
};
