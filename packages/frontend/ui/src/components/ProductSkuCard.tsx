/**
 * ProductSkuCard — 通用纯视觉商品规格选择卡（纯数据驱动，无业务接口耦合）
 */
import { Component, For, Show } from 'solid-js';
import { Tag } from './Tag';

export interface ProductSkuCardProps {
  title: string;
  subtitle?: string;
  priceCents: number;
  originalPriceCents?: number | null;
  stock?: number;
  specs?: string[];
  badge?: string;
  selected?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  class?: string;
}

const formatYuan = (cents: number) => `¥${(cents / 100).toFixed(2)}`;

export const ProductSkuCard: Component<ProductSkuCardProps> = (props) => {
  const soldOut = () => props.disabled || (props.stock !== undefined && props.stock <= 0);

  return (
    <div
      role="button"
      tabIndex={soldOut() ? -1 : 0}
      onClick={() => {
        if (!soldOut()) props.onSelect?.();
      }}
      onKeyDown={(e) => {
        if (!soldOut() && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          props.onSelect?.();
        }
      }}
      class={[
        'p-4 rounded-xl border-2 transition-colors text-left select-none',
        soldOut() ? 'opacity-55 cursor-not-allowed bg-[#f9fafb] border-[#e5e7eb]' : 'cursor-pointer',
        props.selected && !soldOut()
          ? 'border-[var(--brand)] bg-[var(--brand-10)]'
          : 'border-[#e5e7eb] bg-white hover:border-[#d1d5db]',
        props.class,
      ]}
    >
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-sm font-bold text-[var(--text-primary)]">{props.title}</span>
            <Show when={props.badge}>
              <Tag type="brand" size="sm">{props.badge}</Tag>
            </Show>
          </div>
          <Show when={props.subtitle}>
            <p class="text-xs text-[var(--text-muted)] mt-1">{props.subtitle}</p>
          </Show>
        </div>

        <div class="text-right shrink-0">
          <div class="text-base font-bold text-[var(--brand)]">{formatYuan(props.priceCents)}</div>
          <Show when={props.originalPriceCents && props.originalPriceCents > props.priceCents}>
            <div class="text-[11px] text-[var(--text-muted)] line-through">
              {formatYuan(props.originalPriceCents!)}
            </div>
          </Show>
        </div>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-2 mt-3">
        <div class="flex flex-wrap gap-1">
          <For each={props.specs || []} keyed={false}>
            {(spec) => <Tag type="neutral" size="sm">{spec()}</Tag>}
          </For>
        </div>
        <Show when={props.stock !== undefined}>
          <span class="text-[11px] text-[var(--text-muted)]">
            {props.stock! > 0 ? `库存 ${props.stock}` : '暂时缺货'}
          </span>
        </Show>
      </div>
    </div>
  );
};
