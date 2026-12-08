/**
 * SkuSpecSelector — 通用电商 SKU 规格矩阵选择胶囊组
 */
import { Component, createMemo, For, Show } from '@xmcore/qore';
import { Tag } from './Tag';

export interface SkuSpecOption {
  id: string;
  label: string;
  priceCents?: number;
  stock?: number;
  disabled?: boolean;
}

export interface SkuSpecSelectorProps {
  options: SkuSpecOption[];
  selectedId: string;
  onChange: (id: string) => void;
  label?: string;
  class?: string;
}

export const SkuSpecSelector: Component<SkuSpecSelectorProps> = (props) => {
  return (
    <div class={['space-y-2', props.class]}>
      <Show when={props.label}>
        <div class="text-xs font-bold text-[var(--text-muted)]">{props.label}</div>
      </Show>
      <div class="flex flex-wrap gap-2">
        <For each={props.options} keyed={false}>
          {(opt) => {
            const soldOut = createMemo(() => opt().disabled || (opt().stock !== undefined && opt().stock! <= 0));
            const isSelected = createMemo(() => props.selectedId === opt().id && !soldOut());

            return (
              <div
                role="button"
                tabIndex={soldOut() ? -1 : 0}
                onClick={() => {
                  if (!soldOut()) props.onChange(opt().id);
                }}
                onKeyDown={(e) => {
                  if (!soldOut() && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    props.onChange(opt().id);
                  }
                }}
                class={[
                  'px-3 py-1.5 rounded-lg border text-xs font-medium transition-all flex items-center gap-1.5 select-none',
                  soldOut()
                    ? 'border-[#e5e7eb] bg-[#f9fafb] text-[var(--text-muted)] opacity-55 cursor-not-allowed line-through'
                    : isSelected()
                      ? 'border-[var(--brand)] bg-[var(--brand-10)] text-[var(--brand)] font-bold cursor-pointer'
                      : 'border-[#e5e7eb] bg-white text-[var(--text-primary)] hover:border-[#d1d5db] cursor-pointer',
                ]}
              >
                <span>{opt().label}</span>
                <Show when={opt().priceCents !== undefined}>
                  <span class="text-[11px] opacity-80">¥{((opt().priceCents || 0) / 100).toFixed(0)}</span>
                </Show>
                <Show when={soldOut()}>
                  <Tag type="neutral" size="sm">缺货</Tag>
                </Show>
              </div>
            );
          }}
        </For>
      </div>
    </div>
  );
};
