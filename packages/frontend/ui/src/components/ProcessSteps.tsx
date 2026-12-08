import { omit, createMemo, JSX, For, Show } from '../utils/solidCompat';
/**
 * ProcessSteps — 流程步骤时间轴组件
 */

export interface ProcessStepItem {
  title: JSX.Element
  description?: JSX.Element
}

export interface ProcessStepsProps {
  items: ProcessStepItem[]
  class?: string
}

export function ProcessSteps(props: ProcessStepsProps) {

  return (
    <div class={`flex flex-col gap-5 pl-1 ${props.class || ''}`}>
      <For keyed={false} each={props.items}>
        {(item, i) => {
          const idx = createMemo(() => i + 1);
          const formattedIdx = createMemo(() => idx() < 10 ? `0${idx()}` : `${idx()}`);
          const isLast = createMemo(() => i === props.items.length - 1);

          return (
            <div class="flex gap-4 relative">
              <div class="flex flex-col items-center shrink-0 relative">
                <div class="w-7 h-7 rounded-full bg-[var(--brand-5)] text-[var(--brand)] text-xs font-bold flex items-center justify-center border border-[var(--brand-10)] shadow-[0_2px_8px_rgba(0,0,0,0.02)] relative z-10">
                  {formattedIdx()}
                </div>
                <Show when={!isLast()}>
                  <div class="absolute top-7 bottom-[-20px] left-1/2 -translate-x-1/2 w-px bg-[var(--border-subtle)]" />
                </Show>
              </div>
              <div class="flex flex-col pb-2">
                <span class="text-xs font-bold text-[var(--text-primary)]">{item().title}</span>
                <Show when={item().description}>
                  <span class="text-xs text-[var(--text-secondary)] leading-relaxed mt-1">
                    {item().description}
                  </span>
                </Show>
              </div>
            </div>
          )
        }}
      </For>
    </div>
  )
}
