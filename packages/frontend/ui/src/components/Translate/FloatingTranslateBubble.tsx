import { Show } from 'solid-js'
import { IconButton } from '../IconButton'
import { toast } from '../Toast'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface FloatingTranslateBubbleProps {
  sourceText: string
  translatedText: string
  engineLabel?: string
  latencyMs?: number | null
  loading?: boolean
  onPin?: () => void
  onClose?: () => void
}

export function FloatingTranslateBubble(props: FloatingTranslateBubbleProps) {
  const handleCopy = async () => {
    if (!props.translatedText.trim()) return
    const ok = await writeSystemClipboardText(props.translatedText)
    if (ok) toast.success('已复制译文')
  }

  return (
    <div class="w-full max-w-sm rounded-xl bg-white border border-[#e5e7eb] shadow-lg overflow-hidden">
      <div class="flex items-center justify-between px-3 py-2 bg-[#f9fafb] border-b border-[#f3f4f6]">
        <div class="flex items-center gap-1.5">
          <span class="i-carbon-translate text-[var(--brand)] text-sm" />
          <span class="text-xs font-semibold text-[#111827]">瞬译气泡</span>
          <Show when={props.engineLabel}>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-[var(--brand-10)] text-[var(--brand)]">
              {props.engineLabel}
            </span>
          </Show>
          <Show when={props.latencyMs !== null && props.latencyMs !== undefined}>
            <span class="text-[10px] text-[#9ca3af]">{props.latencyMs}ms</span>
          </Show>
        </div>

        <div class="flex items-center gap-0.5">
          <Show when={props.onPin}>
            <IconButton
              size="sm"
              variant="ghost"
              icon="i-carbon-pin"
              title="置顶钉在桌面"
              onClick={() => props.onPin?.()}
            />
          </Show>
          <IconButton
            size="sm"
            variant="ghost"
            icon="i-carbon-copy"
            title="复制译文"
            disabled={!props.translatedText.trim()}
            onClick={handleCopy}
          />
          <Show when={props.onClose}>
            <IconButton
              size="sm"
              variant="ghost"
              icon="i-carbon-close"
              title="关闭"
              onClick={() => props.onClose?.()}
            />
          </Show>
        </div>
      </div>

      <div class="p-3 flex flex-col gap-2 text-xs">
        <div class="text-[#6b7280] line-clamp-2 border-l-2 border-[#e5e7eb] pl-2">
          {props.sourceText}
        </div>
        <div class="text-[#111827] text-sm leading-relaxed select-text">
          <Show
            when={!props.loading}
            fallback={
              <span class="text-xs text-[#6b7280] flex items-center gap-1.5">
                <span class="i-carbon-circle-dash animate-spin text-[var(--brand)]" />
                正在翻译...
              </span>
            }
          >
            {props.translatedText}
          </Show>
        </div>
      </div>
    </div>
  )
}
