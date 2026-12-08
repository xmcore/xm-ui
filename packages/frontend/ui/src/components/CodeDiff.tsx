import { createSignal, For, Show } from '../utils/solidCompat';
export interface CodeDiffLine {
  type: 'added' | 'removed' | 'normal'
  content: string
  lineNumber?: number
}

export interface CodeDiffProps {
  lines?: CodeDiffLine[]
  filename?: string
  showLineNumbers?: boolean
  class?: string
  tag?: string
}

export function CodeDiff(props: CodeDiffProps) {
  const defaultLines: CodeDiffLine[] = [
    { type: 'removed', content: '-   font-size: 14px;' },
    { type: 'removed', content: '-   background: #ffffff;' },
    { type: 'added', content: '+   font-size: var(--text-base);' },
    { type: 'added', content: '+   background: var(--bg-card);' },
    { type: 'normal', content: '    border-radius: var(--radius-lg);' }
  ]

  const displayLines = () => props.lines || defaultLines
  const filename = () => props.filename || 'xm-ui / src / styles / core.css'
  const showLineNumbers = () => props.showLineNumbers !== false

  const getLineClass = (type: CodeDiffLine['type']) => {
    if (type === 'added') return 'bg-[var(--success-10)] text-[var(--success)] border-l-2 border-[var(--success)] font-mono'
    if (type === 'removed') return 'bg-[var(--danger-10)] text-[var(--danger)] border-l-2 border-[var(--danger)] line-through font-mono'
    return 'text-[var(--text-secondary)] border-l-2 border-transparent font-mono'
  }

  return (
    <div class={`border border-[var(--border)] rounded-xl overflow-hidden text-[9px] w-full text-left bg-[#f9fafb] font-mono select-none ${props.class || ''}`}>
      <div class="bg-white border-b border-[var(--border)] px-3 py-1.5 flex items-center justify-between text-[8px] font-bold text-[var(--text-muted)]">
        <span>{filename()}</span>
        <span class="text-[var(--brand)]">{props.tag || 'DIFF'}</span>
      </div>
      <div class="py-1 overflow-x-auto xm-scrollbar">
        <For keyed={false} each={displayLines()}>
          {(line, index) => (
            <div class={`px-3 py-0.5 flex gap-2 items-center leading-5 hover:bg-[var(--bg-base)] transition-colors ${getLineClass(line().type)}`}>
              <Show when={showLineNumbers()}>
                <span class="w-4 text-right text-[var(--text-muted)] select-none text-[8px] font-bold shrink-0">{index + 1}</span>
              </Show>
              <span class="whitespace-pre">{line().content}</span>
            </div>
          )}
        </For>
      </div>
    </div>
  )
}
