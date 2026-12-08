import { createSignal, createMemo, For, Show } from '../utils/solidCompat';
import { Card } from './Card';
export interface PromptVariable {
  key: string
  label: string
}

export interface PromptEditorProps {
  initialValue?: string
  variables?: PromptVariable[]
  onChange?: (val: string) => void
  placeholder?: string
  class?: string
}

export function PromptEditor(props: PromptEditorProps) {
  const [value, setValue] = createSignal(props.initialValue || '你是一个专业级数字员工助理。请根据 {industry} 行业的受众偏好，为他们生成一份包含 {bonus_info} 的文案模板。')
  const [variables] = createSignal<PromptVariable[]>(props.variables || [
    { key: 'industry', label: '目标行业' },
    { key: 'bonus_info', label: '赠品福利信息' },
    { key: 'brand_tone', label: '品牌风格调性' }
  ])

  const insertVariable = (key: string) => {
    setValue(prev => prev + ` {${key}} `)
    props.onChange?.(value())
  }

  const parts = createMemo(() => {
    const regex = /({[a-zA-Z0-9_]+})/g
    return value().split(regex)
  })

  return (
    <Card variant="glass" noPadding class={`w-full text-left ${props.class || ''}`}>
      <div class="h-[160px] p-3 flex flex-col overflow-hidden bg-[var(--bg-card)] rounded-xl border border-[var(--border)]">
        {/* Variable Tags Row */}
        <div class="flex items-center gap-1.5 flex-wrap mb-2 border-b border-[var(--border)] pb-2">
          <span class="text-[9px] font-bold text-[var(--text-muted)] select-none mr-1">插入变量:</span>
          <For keyed={false} each={variables()}>
            {(v) => (
              <button 
                onClick={() => insertVariable(v().key)}
                class="px-2 py-0.5 text-[9px] font-bold border border-[var(--border)] hover:border-[var(--brand)] bg-[var(--bg-panel)] hover:bg-[var(--brand-soft)] rounded-md text-[var(--text-secondary)] hover:text-[var(--brand)] transition-all cursor-pointer"
              >
                +{v().label}
              </button>
            )}
          </For>
        </div>

        {/* Editor Main Section */}
        <div class="flex-1 flex gap-2 min-h-0">
          <textarea 
            value={value()}
            onInput={(e) => {
              setValue(e.currentTarget.value)
              props.onChange?.(e.currentTarget.value)
            }}
            placeholder={props.placeholder || '请输入 AI 提示词...'}
            class="w-1/2 h-full bg-[var(--bg-deep)] border border-[var(--border)] rounded-lg p-2 text-[10px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] font-medium resize-none focus:outline-none focus:border-[var(--brand)] focus:ring-1 focus:ring-[var(--brand)]"
          />

          <div class="w-1/2 h-full bg-[var(--bg-deep)] border border-[var(--border)] rounded-lg p-2 text-[10px] text-[var(--text-secondary)] overflow-y-auto leading-relaxed select-none">
            <div class="text-[9px] font-bold text-[var(--text-muted)] mb-1 border-b border-[var(--border)] pb-0.5">变量渲染预览</div>
            <For keyed={false} each={parts()}>
              {(part) => {
                const isVar = createMemo(() => part().startsWith('{') && part().endsWith('}'));
                const varInfo = createMemo(() => {
                  if (!isVar()) return null;
                  const varKey = part().slice(1, -1);
                  const matched = variables().find(v => v.key === varKey);
                  return matched ? matched.label : varKey;
                });

                return (
                  <Show when={isVar()} fallback={<span class="whitespace-pre-wrap">{part()}</span>}>
                    <span class="inline-flex items-center px-1.5 py-0.5 mx-0.5 rounded bg-[var(--brand-10)] border border-[var(--brand-20)] text-[9px] font-black text-[var(--brand)] select-all">
                      {varInfo()}
                    </span>
                  </Show>
                );
              }}
            </For>
          </div>
        </div>
      </div>
    </Card>
  )
}
