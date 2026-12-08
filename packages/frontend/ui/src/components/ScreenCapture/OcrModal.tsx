/**
 * @xmcore/ui 微信同款 OCR 文字识别提取与智能翻译弹窗
 * 严格遵循星码行空规范：单文件 ≤ 300 行限额 (铁律 35)
 */
import { For, Show, createSignal, createEffect, createTrackedEffect } from 'solid-js'
import { Dialog } from '../Dialog'
import { Button } from '../Button'
import { toast } from '../Toast'
import { OcrResult, translateText } from './ocrEngine'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface OcrModalProps {
  open: boolean
  loading: boolean
  ocrResult: OcrResult | null
  isTranslate?: boolean
  onClose: () => void
}

export function OcrModal(props: OcrModalProps) {
  const [translatedText, setTranslatedText] = createSignal<string>('')
  const [translating, setTranslating] = createSignal<boolean>(false)

  createTrackedEffect(() => {
    const isOpen = props.open
    const isTrans = props.isTranslate
    const full = props.ocrResult?.fullText
    if (isOpen && isTrans && full) {
      setTranslating(true)
      translateText(full)
        .then((trans) => setTranslatedText(trans))
        .catch(() => setTranslatedText('（翻译服务暂不可用）'))
        .finally(() => setTranslating(false))
    } else if (!isTrans) {
      setTranslatedText('')
    }
  })

  const handleCopy = async (text: string, label: string = '文本') => {
    try {
    await writeSystemClipboardText(text).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
      toast.success(`已复制${label}`)
    } catch {
      toast.error('复制失败，请检查剪贴板权限')
    }
  }

  return (
    <Dialog
      open={props.open}
      onClose={props.onClose}
      zIndex={10001}
      title={props.isTranslate ? '选区智能翻译' : 'OCR 智能文字提取'}
      size="md"
    >
      <div class="flex flex-col gap-4 text-xs">
        <Show
          when={!props.loading}
          fallback={
            <div class="flex flex-col items-center justify-center py-12 gap-3 text-[#6b7280]">
              <span class="i-carbon-circle-dash animate-spin text-3xl text-[var(--brand)]" />
              <span>正在分析选区图像并提取文字...</span>
            </div>
          }
        >
          <Show
            when={(props.ocrResult?.lines.length || 0) > 0}
            fallback={
              <div class="flex flex-col items-center justify-center py-10 gap-2 text-[#9ca3af]">
                <span class="i-carbon-document-unknown text-3xl" />
                <span>未在选区中检测到清晰文字内容</span>
                <span class="text-[11px] text-[#d1d5db]">建议重新框选文字对比度更高的区域</span>
              </div>
            }
          >
            {/* 翻译模式结果展示 */}
            <Show when={props.isTranslate}>
              <div class="flex flex-col gap-2 p-3 bg-[var(--brand-10)] border border-[rgba(var(--brand-rgb),0.2)] rounded-lg">
                <div class="flex items-center justify-between">
                  <span class="font-bold text-[var(--brand)] flex items-center gap-1.5">
                    <span class="i-carbon-translate text-sm" />
                    <span>智能译文</span>
                  </span>
                  <Button
                    variant="soft"
                    size="sm"
                    onClick={() => handleCopy(translatedText(), '译文')}
                    disabled={!translatedText() || translating()}
                  >
                    复制译文
                  </Button>
                </div>
                <div class="text-[var(--brand)] leading-relaxed break-all select-text max-h-40 overflow-y-auto">
                  {translating() ? '正在联网翻译中...' : translatedText()}
                </div>
              </div>
            </Show>

            {/* 原文行列表 */}
            <div class="flex items-center justify-between bg-[#f9fafb] p-3 rounded-lg border border-[#e5e7eb]">
              <div class="flex items-center gap-2">
                <span class="i-carbon-document-tasks text-lg text-[var(--brand)]" />
                <span class="text-[#374151] font-medium">
                  共检测到 {props.ocrResult?.lines.length} 行文本
                </span>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => handleCopy(props.ocrResult?.fullText || '', '全文')}
              >
                复制全文
              </Button>
            </div>

            <div class="max-h-64 overflow-y-auto flex flex-col gap-2 pr-1">
              <For keyed={false} each={props.ocrResult?.lines}>
                {(line, idx) => (
                  <div class="group flex items-center justify-between p-2.5 rounded-lg bg-white border border-[#e5e7eb] hover:border-[var(--brand)] hover:shadow-sm transition-all">
                    <div class="flex items-center gap-2.5 flex-1 min-w-0 pr-2">
                      <span class="text-[10px] text-[#9ca3af] font-mono w-5 shrink-0 text-right">
                        {idx + 1}
                      </span>
                      <span class="text-[#111827] select-text break-all leading-normal font-sans">
                        {line()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(line(), '单行')}
                      class="shrink-0 p-1.5 rounded hover:bg-[var(--brand-10)] text-[#6b7280] hover:text-[var(--brand)] transition-colors opacity-0 group-hover:opacity-100"
                      title="复制单行"
                    >
                      <span class="i-carbon-copy text-sm block" />
                    </button>
                  </div>
                )}
              </For>
            </div>
          </Show>
        </Show>

        <div class="flex justify-end pt-2 border-t border-[#e5e7eb]">
          <Button variant="ghost" size="sm" onClick={props.onClose}>
            关闭
          </Button>
        </div>
      </div>
    </Dialog>
  )
}
export default OcrModal
