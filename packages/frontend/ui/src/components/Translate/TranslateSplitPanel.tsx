import { Show, createSignal, createEffect } from 'solid-js'
import { Button } from '../Button'
import { IconButton } from '../IconButton'
import { Select } from '../Select'
import { Tag } from '../Tag'
import { Textarea } from '../Textarea'
import { toast } from '../Toast'
import { writeSystemClipboardText } from '@xmcore/utils'

export interface LanguageOption {
  label: string
  value: string
}

export const DEFAULT_TRANSLATE_LANGUAGES: LanguageOption[] = [
  { label: '自动检测', value: 'auto' },
  { label: '简体中文', value: 'zh' },
  { label: '英语 (EN)', value: 'en' },
  { label: '日语 (JA)', value: 'ja' },
  { label: '韩语 (KO)', value: 'ko' },
  { label: '法语 (FR)', value: 'fr' },
  { label: '德语 (DE)', value: 'de' },
  { label: '俄语 (RU)', value: 'ru' },
]

export interface TranslateSplitPanelProps {
  sourceText: string
  translatedText: string
  sourceLang: string
  targetLang: string
  loading?: boolean
  engineLabel?: string
  latencyMs?: number | null
  sceneLabel?: string
  glossaryHits?: number
  languages?: LanguageOption[]
  onSourceTextChange: (text: string) => void
  onSourceLangChange: (lang: string) => void
  onTargetLangChange: (lang: string) => void
  onSwapLanguages?: () => void
  onTranslate: () => void
  onSaveVocabulary?: (source: string, target: string) => void
}

export function TranslateSplitPanel(props: TranslateSplitPanelProps) {
  const [draft, setDraft] = createSignal(props.sourceText)

  createEffect(
    () => props.sourceText,
    (next) => {
      if (next !== draft()) {
        setDraft(next)
      }
    }
  )

  const targetOptions = () =>
    (props.languages || DEFAULT_TRANSLATE_LANGUAGES).filter((l) => l.value !== 'auto')

  const handleCopy = async (text: string, label: string) => {
    if (!text.trim()) return
    const ok = await writeSystemClipboardText(text)
    if (ok) toast.success(`已复制${label}`)
    else toast.error('复制失败，请检查剪贴板权限')
  }

  return (
    <div class="flex flex-col gap-3 w-full">
      {/* 顶部语种与控制栏 */}
      <div class="flex flex-wrap items-center justify-between gap-2 bg-white p-3 rounded-xl border border-[#e5e7eb]">
        <div class="flex items-center gap-2 flex-wrap">
          <div class="w-36">
            <Select
              size="sm"
              value={props.sourceLang}
              onChange={(val) => props.onSourceLangChange(String(val))}
              options={props.languages || DEFAULT_TRANSLATE_LANGUAGES}
            />
          </div>
          <IconButton
            size="sm"
            variant="ghost"
            icon="i-carbon-arrows-horizontal"
            title="互换源语言与目标语言"
            disabled={props.sourceLang === 'auto'}
            onClick={() => props.onSwapLanguages?.()}
          />
          <div class="w-36">
            <Select
              size="sm"
              value={props.targetLang}
              onChange={(val) => props.onTargetLangChange(String(val))}
              options={targetOptions()}
            />
          </div>
        </div>

        <div class="flex items-center gap-2">
          <Show when={props.sceneLabel}>
            <Tag variant="soft" size="sm">
              {props.sceneLabel}
            </Tag>
          </Show>
          <Show when={(props.glossaryHits || 0) > 0}>
            <Tag variant="soft" size="sm">
              命中术语 {props.glossaryHits}
            </Tag>
          </Show>
          <Button
            size="sm"
            variant="primary"
            loading={props.loading}
            onClick={() => props.onTranslate()}
          >
            <span class="i-carbon-translate mr-1" />
            立即翻译
          </Button>
        </div>
      </div>

      {/* 双栏源文 / 译文工作区 */}
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* 左栏：原文输入 */}
        <div class="flex flex-col bg-white rounded-xl border border-[#e5e7eb] overflow-hidden min-h-[240px]">
          <div class="flex items-center justify-between px-3 py-2 border-b border-[#f3f4f6] bg-[#f9fafb]">
            <span class="text-xs font-medium text-[#374151] flex items-center gap-1.5">
              <span class="i-carbon-document text-[var(--brand)]" />
              原文输入
            </span>
            <div class="flex items-center gap-1">
              <span class="text-[11px] text-[#9ca3af] mr-1">{draft().length} 字</span>
              <Show when={draft().length > 0}>
                <IconButton
                  size="sm"
                  variant="ghost"
                  icon="i-carbon-close"
                  title="清空原文"
                  onClick={() => {
                    setDraft('')
                    props.onSourceTextChange('')
                  }}
                />
              </Show>
            </div>
          </div>
          <div class="flex-1 p-2">
            <Textarea
              class="w-full h-full min-h-[190px] border-0 shadow-none focus:ring-0"
              placeholder="请输入、粘贴待翻译文本，支持自动识别语种与代码/学术场景..."
              value={draft()}
              onInput={(v: string) => {
                setDraft(v)
                props.onSourceTextChange(v)
              }}
            />
          </div>
        </div>

        {/* 右栏：译文结果 */}
        <div class="flex flex-col bg-white rounded-xl border border-[#e5e7eb] overflow-hidden min-h-[240px]">
          <div class="flex items-center justify-between px-3 py-2 border-b border-[#f3f4f6] bg-[#f9fafb]">
            <div class="flex items-center gap-2">
              <span class="text-xs font-medium text-[#374151] flex items-center gap-1.5">
                <span class="i-carbon-text-annotation-toggle text-[var(--brand)]" />
                译文结果
              </span>
              <Show when={props.engineLabel}>
                <span class="text-[11px] px-1.5 py-0.5 rounded bg-[var(--brand-10)] text-[var(--brand)] font-medium">
                  {props.engineLabel}
                </span>
              </Show>
              <Show when={props.latencyMs !== null && props.latencyMs !== undefined}>
                <span class="text-[11px] text-[#6b7280]">{props.latencyMs} ms</span>
              </Show>
            </div>
            <div class="flex items-center gap-1">
              <Show when={props.onSaveVocabulary && props.translatedText.trim().length > 0}>
                <IconButton
                  size="sm"
                  variant="ghost"
                  icon="i-carbon-bookmark-add"
                  title="收藏至生词本"
                  onClick={() => props.onSaveVocabulary?.(draft(), props.translatedText)}
                />
              </Show>
              <IconButton
                size="sm"
                variant="ghost"
                icon="i-carbon-copy"
                title="复制译文"
                disabled={!props.translatedText.trim()}
                onClick={() => handleCopy(props.translatedText, '译文')}
              />
            </div>
          </div>
          <div class="flex-1 p-3 text-sm text-[#111827] leading-relaxed whitespace-pre-wrap select-text overflow-y-auto">
            <Show
              when={!props.loading}
              fallback={
                <div class="flex items-center gap-2 text-xs text-[#6b7280]">
                  <span class="i-carbon-circle-dash animate-spin text-[var(--brand)]" />
                  <span>正在计算译文...</span>
                </div>
              }
            >
              <Show
                when={props.translatedText.trim().length > 0}
                fallback={<span class="text-[#9ca3af]">译文将在此处实时呈现</span>}
              >
                {props.translatedText}
              </Show>
            </Show>
          </div>
        </div>
      </div>
    </div>
  )
}
