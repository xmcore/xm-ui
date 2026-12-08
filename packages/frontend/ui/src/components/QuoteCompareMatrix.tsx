import { Component, For, Show } from 'solid-js';
import { Button } from './Button';
import { Card } from './Card';
import { Tag } from './Tag';

export interface QuoteComparePlan {
  id: string;
  provider: string;
  title: string;
  priceYuan: number;
  recommended?: boolean;
  highlights: string[];
  badge?: string;
}

export interface QuoteCompareMatrixProps {
  plans: QuoteComparePlan[];
  selectedId?: string | null;
  onSelect?: (plan: QuoteComparePlan) => void;
  ctaText?: string;
  class?: string;
}

/** 通用多方案报价横向对比矩阵卡片 */
export const QuoteCompareMatrix: Component<QuoteCompareMatrixProps> = (props) => {
  return (
    <div class={['grid grid-cols-1 md:grid-cols-3 gap-4', props.class || ''].join(' ')}>
      <For each={props.plans} keyed={(p) => p.id}>
        {(planItem) => {
          const plan = () => planItem();
          const active = () => props.selectedId === plan().id;
          return (
            <Card
              class={[
                'p-4 bg-white rounded-xl flex flex-col justify-between gap-4 border transition-colors',
                active() || plan().recommended
                  ? 'border-[var(--brand)] bg-[var(--brand-10)]'
                  : 'border-[rgba(226,232,240,0.8)]',
              ].join(' ')}
            >
              <div class="space-y-3">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-medium text-slate-500">{plan().provider}</span>
                  <Show when={plan().recommended || plan().badge}>
                    <Tag type="brand">{plan().badge || '推荐方案'}</Tag>
                  </Show>
                </div>
                <div>
                  <div class="text-base font-bold text-slate-900">{plan().title}</div>
                  <div class="text-2xl font-extrabold text-[var(--brand)] mt-1">
                    ¥{plan().priceYuan.toFixed(2)}
                  </div>
                </div>
                <div class="space-y-1.5 pt-2 border-t border-slate-100">
                  <For each={plan().highlights} keyed={false}>
                    {(h) => (
                      <div class="flex items-center gap-1.5 text-xs text-slate-700">
                        <span class="i-carbon-checkmark-filled text-[var(--brand)] shrink-0" />
                        <span>{h()}</span>
                      </div>
                    )}
                  </For>
                </div>
              </div>
              <Button
                size="sm"
                variant={active() ? 'primary' : 'outline'}
                class="w-full"
                onClick={() => props.onSelect?.(plan())}
              >
                {active() ? '已选定方案' : props.ctaText || '采用此方案'}
              </Button>
            </Card>
          );
        }}
      </For>
    </div>
  );
};
