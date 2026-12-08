/**
 * Timeline — 通用纯视觉垂直时间轴零件（适用于快递物流轨迹、订单状态流转等）
 */
import { Component, For, Show } from 'solid-js';

export interface TimelineItem {
  time: string;
  title: string;
  description?: string;
  active?: boolean;
}

export interface TimelineProps {
  items: TimelineItem[];
  emptyText?: string;
  class?: string;
}

export const Timeline: Component<TimelineProps> = (props) => {
  return (
    <div class={['space-y-0', props.class]}>
      <Show
        when={props.items.length > 0}
        fallback={
          <div class="py-6 text-center text-xs text-[var(--text-muted)]">
            {props.emptyText || '暂无轨迹节点'}
          </div>
        }
      >
        <For each={props.items} keyed={false}>
          {(item, idx) => {
            const isHead = () => Boolean(item().active) || idx === 0;
            const isLast = () => idx === props.items.length - 1;
            return (
              <div class="flex gap-3">
                <div class="flex flex-col items-center">
                  <div
                    class={[
                      'w-3 h-3 rounded-full mt-1 shrink-0 border-2',
                      isHead()
                        ? 'bg-[var(--brand)] border-[var(--brand)]'
                        : 'bg-white border-[#d1d5db]',
                    ]}
                  />
                  <Show when={!isLast()}>
                    <div class="w-px flex-1 bg-[#e5e7eb] my-1 min-h-[20px]" />
                  </Show>
                </div>
                <div class="pb-4 min-w-0 flex-1">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span
                      class={[
                        'text-xs font-semibold',
                        isHead() ? 'text-[var(--brand)]' : 'text-[var(--text-primary)]',
                      ]}
                    >
                      {item().title}
                    </span>
                    <span class="text-[11px] text-[var(--text-muted)]">{item().time}</span>
                  </div>
                  <Show when={item().description}>
                    <p class="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                      {item().description}
                    </p>
                  </Show>
                </div>
              </div>
            );
          }}
        </For>
      </Show>
    </div>
  );
};
