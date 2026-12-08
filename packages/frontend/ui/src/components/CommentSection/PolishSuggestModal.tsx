import { Show } from 'solid-js'
import { Button } from '../Button'

export interface PolishSuggestModalProps {
  open: boolean
  originalContent: string
  polishedContent: string
  violationWord?: string | null
  loading?: boolean
  onAccept: (polished: string) => void
  onCancel: () => void
}

export function PolishSuggestModal(props: PolishSuggestModalProps) {
  return (
    <Show when={props.open}>
      <div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(0,0,0,0.4)]">
        <div class="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-[#e5e7eb] flex flex-col gap-4 animate-in fade-in duration-200">
          {/* 标题 */}
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <span class="w-8 h-8 rounded-xl bg-[#fef2f2] text-[#ef4444] flex items-center justify-center text-base">
                <span class="i-carbon-warning-filled" />
              </span>
              <div>
                <h3 class="text-base font-bold text-[#111827]">
                  言论合规温馨提示
                </h3>
                <p class="text-[11px] text-[#6b7280]">
                  根据互联网跟帖评论服务规定，发表内容需符合文明规范
                </p>
              </div>
            </div>
            <button
              type="button"
              class="text-[#9ca3af] hover:text-[#111827] cursor-pointer"
              onClick={() => props.onCancel()}
            >
              <span class="i-carbon-close text-lg" />
            </button>
          </div>

          {/* 违规词提示 */}
          <Show when={props.violationWord}>
            <div class="bg-[#fef2f2] border border-[#fee2e2] px-3.5 py-2 rounded-xl text-xs text-[#b91c1c] flex items-center gap-2">
              <span class="i-carbon-security text-sm shrink-0" />
              <span>
                检测到包含敏感或不文明字词：「<strong class="font-bold">{props.violationWord}</strong>」
              </span>
            </div>
          </Show>

          {/* 对照区 */}
          <div class="flex flex-col gap-3">
            <div class="flex flex-col gap-1">
              <span class="text-[11px] font-bold text-[#6b7280]">原始发言（可能引起争议或违规）：</span>
              <div class="bg-[#f9fafb] p-3 rounded-xl border border-[#e5e7eb] text-xs text-[#6b7280] line-through leading-relaxed">
                {props.originalContent}
              </div>
            </div>

            <div class="flex flex-col gap-1">
              <span class="text-[11px] font-bold text-[var(--brand,#8b5cf6)] flex items-center gap-1">
                <span class="i-carbon-bot text-xs" />
                DeepSeek AI 为您重构的合规建设性表达：
              </span>
              <div class="bg-[#f5f3ff] p-3 rounded-xl border border-[#ddd6fe] text-xs text-[#4c1d95] font-medium leading-relaxed">
                {props.polishedContent}
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <div class="flex items-center justify-end gap-3 pt-3 border-t border-[#f3f4f6]">
            <Button
              variant="ghost"
              size="sm"
              class="!rounded-xl"
              onClick={() => props.onCancel()}
            >
              返回修改
            </Button>
            <Button
              variant="primary"
              size="sm"
              class="!rounded-xl px-5"
              loading={props.loading}
              onClick={() => props.onAccept(props.polishedContent)}
            >
              <span class="i-carbon-checkmark mr-1.5" /> 采纳并合规发表
            </Button>
          </div>
        </div>
      </div>
    </Show>
  )
}
