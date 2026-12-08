/**
 * AddressCard — 通用纯视觉收货地址选择卡（内置气泡二次确认删除）
 */
import { Component, Show } from 'solid-js';
import { Button } from './Button';
import { Tag } from './Tag';

export interface AddressCardProps {
  receiverName: string;
  phone: string;
  regionText: string;
  detailAddress: string;
  isDefault?: boolean;
  selected?: boolean;
  onSelect?: () => void;
  onDelete?: () => void;
  class?: string;
}

export const AddressCard: Component<AddressCardProps> = (props) => {
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => props.onSelect?.()}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          props.onSelect?.();
        }
      }}
      class={[
        'p-3.5 rounded-xl border-2 transition-colors cursor-pointer select-none',
        props.selected
          ? 'border-[var(--brand)] bg-[var(--brand-10)]'
          : 'border-[#e5e7eb] bg-white hover:border-[#d1d5db]',
        props.class,
      ]}
    >
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 flex-1 space-y-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-sm font-bold text-[var(--text-primary)]">{props.receiverName}</span>
            <span class="text-xs text-[var(--text-muted)]">{props.phone}</span>
            <Show when={props.isDefault}>
              <Tag type="brand" size="sm">默认</Tag>
            </Show>
          </div>
          <div class="text-xs text-[var(--text-primary)] leading-relaxed">
            {props.regionText} {props.detailAddress}
          </div>
        </div>

        <Show when={props.onDelete}>
          <div onClick={(e) => e.stopPropagation()}>
            <Button
              size="sm"
              variant="ghost"
              icon="i-carbon-trash-can"
              confirmTitle="确定删除该收货地址？"
              confirmOkVariant="danger"
              onConfirm={() => props.onDelete?.()}
            >
              删除
            </Button>
          </div>
        </Show>
      </div>
    </div>
  );
};
