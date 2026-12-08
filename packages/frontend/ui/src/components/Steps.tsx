import { omit, createMemo, JSX, For, Show } from '../utils/solidCompat';
/**
 * Steps — 步骤条
 *
 * 支持 horizontal / vertical 方向
 */

export interface StepItem {
  title: JSX.Element
  description?: JSX.Element
}

export interface StepsProps {
  current: number
  items: StepItem[]
  direction?: 'horizontal' | 'vertical'
  onChange?: (current: number) => void
  class?: string
}

export function Steps(props: StepsProps) {
  
  const isH = () => props.direction !== 'vertical'
  const isClickable = () => typeof props.onChange === 'function'

  return (
    <div class={`flex ${isH() ? 'flex-row items-start w-full' : 'flex-col gap-0'} ${props.class || ''}`}>
      <For keyed={false} each={props.items}>
        {(item, i) => {
          const idx = createMemo(() => i + 1);
          const status = createMemo(() => idx() < props.current ? 'finish' : idx() === props.current ? 'process' : 'wait');
          const isLast = createMemo(() => i === props.items.length - 1);
          const handleClick = () => {
            if (isClickable()) {
              props.onChange?.(idx());
            }
          };

          return (
            <div class={`flex relative ${isH() ? (isLast() ? 'flex-none' : 'flex-1') : 'flex-row items-start'}`} style={isH() && !isLast() ? { 'flex-basis': '0%', 'flex-grow': 1 } : {}}>
              {/* 数字/勾 圆圈（支持点击切换） */}
              <div
                onClick={handleClick}
                class={`relative xm-center shrink-0 z-10 transition-all duration-200 w-8 h-8 rounded-full border-2 select-none
                  ${isClickable() ? 'cursor-pointer hover:scale-105 active:scale-95' : ''}
                  ${status() === 'finish' ? 'bg-[var(--brand)] border-[var(--brand)] text-white' :
                    status() === 'process' ? 'border-[var(--brand)] text-[var(--brand)] ring-2 ring-[rgba(var(--brand-rgb),0.2)]' :
                    'border-[var(--border)] text-[var(--text-muted)] hover:border-[#9ca3af]'}
                `}
              >
                <Show when={status() === 'finish'} fallback={<span class="text-sm font-600">{idx()}</span>}>
                  <span class="i-carbon-checkmark text-sm font-bold" />
                </Show>
              </div>

              {/* 文本与连接线 (水平模式) */}
              <Show
                when={isH()}
                fallback={
                  /* 文本 (垂直模式) */
                  <div class="flex flex-col ml-4 pb-8 min-w-0">
                    <div
                      onClick={handleClick}
                      class={`text-sm font-600 h-8 flex items-center transition-colors select-none
                        ${isClickable() ? 'cursor-pointer hover:text-[var(--brand)]' : ''}
                        ${status() === 'process' ? 'text-[var(--text-primary)]' : status() === 'finish' ? 'text-[var(--text-secondary)]' : 'text-[var(--text-muted)]'}
                      `}
                    >{item().title}</div>
                    <Show when={item().description}>
                      <div class="text-xs text-[var(--text-muted)] mt-1 max-w-[320px] leading-relaxed break-words">{item().description}</div>
                    </Show>
                  </div>
                }
              >
                <div class="flex-1 flex flex-col ml-3 min-w-0">
                  <div class="flex items-center h-8">
                    <div
                      onClick={handleClick}
                      class={`text-sm font-600 transition-colors whitespace-nowrap shrink-0 select-none
                        ${isClickable() ? 'cursor-pointer hover:text-[var(--brand)]' : ''}
                        ${status() === 'process' ? 'text-[var(--text-primary)] font-bold' : status() === 'finish' ? 'text-[var(--text-secondary)]' : 'text-[var(--text-muted)]'}
                      `}
                    >{item().title}</div>
                    <Show when={!isLast()}>
                      <div class={`flex-1 h-[2px] ml-4 mr-4 transition-colors duration-300
                        ${status() === 'finish' ? 'bg-[var(--brand)]' : 'bg-[var(--border)]'}
                      `} />
                    </Show>
                  </div>
                  <Show when={item().description}>
                    <div class="text-xs text-[var(--text-muted)] mt-1 pr-4 max-w-[220px] leading-relaxed break-words">{item().description}</div>
                  </Show>
                </div>
              </Show>

              {/* 垂直连接线 */}
              <Show when={!isH() && !isLast()}>
                <div class={`absolute transition-colors duration-300 left-4 top-8 bottom-0 w-[2px] -translate-x-1/2
                  ${status() === 'finish' ? 'bg-[var(--brand)]' : 'bg-[var(--border)]'}
                `} />
              </Show>
            </div>
          )
        }}
      </For>
    </div>
  )
}
