import { type Component, type JSX, createSignal, createMemo, onSettled, Show } from '../../utils/solidCompat'
import { Select, type SelectOption } from '../Select'
import { IconButton } from '../IconButton'
import { Button } from '../Button'
import { listSystemVoiceOptions } from './systemVoices'
import {
  KOKORO_ZH_VOICES,
  NEURAL_VOICE_PREFIX,
  isNeuralVoiceValue,
  neuralVoiceId,
  neuralVoiceLabel,
  neuralVoiceIcon,
} from './neuralVoices'

/** 离线神经音色包状态（模型服务器托管、按需下载，对齐 OCR 模型规范） */
export interface NeuralPackState {
  status: 'uninstalled' | 'downloading' | 'ready' | 'failed'
  pct?: number
  sizeText?: string
  message?: string
  onInstall?: () => void
}

export interface SystemVoicePickerProps {
  value?: string
  onChange?: (value: string) => void
  label?: string
  placeholder?: string
  disabled?: boolean
  class?: string
  previewText?: string
  neural?: NeuralPackState
  /** 播放神经音色，播放结束（或失败）后 resolve；stopNeural 负责中断 */
  previewNeural?: (voiceId: string) => Promise<void>
  stopNeural?: () => void
}

const DEFAULT_PREVIEW_TEXT = '音色试听。星码行空，让每一次播报都清晰动听。'

/**
 * SystemVoicePicker — 本机音色选择器（中文名 + 性别图标 + 下拉行内试听 + 选中结果试听）。
 * 系统音色走 Web Speech；传入 neural 且 ready 时追加 Kokoro 离线神经音色（kokoro: 前缀）。
 */
export const SystemVoicePicker: Component<SystemVoicePickerProps> = (props) => {
  const [systemVoices, setSystemVoices] = createSignal<ReturnType<typeof listSystemVoiceOptions>>([])
  const [playingId, setPlayingId] = createSignal<string | null>(null)

  onSettled(() => {
    const load = () => setSystemVoices(listSystemVoiceOptions())
    load()
    window.speechSynthesis?.addEventListener('voiceschanged', load)
    return () => {
      window.speechSynthesis?.removeEventListener('voiceschanged', load)
      window.speechSynthesis?.cancel()
      props.stopNeural?.()
    }
  })

  const stopPreview = () => {
    window.speechSynthesis?.cancel()
    props.stopNeural?.()
    setPlayingId(null)
  }

  const preview = (value: string) => {
    if (playingId() === value) {
      stopPreview()
      return
    }
    stopPreview()
    const text = props.previewText || DEFAULT_PREVIEW_TEXT
    if (isNeuralVoiceValue(value)) {
      if (!props.previewNeural) return
      setPlayingId(value)
      props.previewNeural(neuralVoiceId(value))
        .catch(() => {})
        .finally(() => setPlayingId((cur) => (cur === value ? null : cur)))
      return
    }
    const synth = window.speechSynthesis
    if (!synth) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-CN'
    const voice = value ? synth.getVoices().find((v) => v.voiceURI === value) : undefined
    if (voice) utterance.voice = voice
    const clear = () => setPlayingId((cur) => (cur === value ? null : cur))
    utterance.onend = clear
    utterance.onerror = clear
    setPlayingId(value)
    synth.speak(utterance)
  }

  const previewAction = (value: string): JSX.Element => (
    <IconButton
      size="xs"
      variant="ghost"
      icon="i-carbon-play-filled"
      activeIcon="i-carbon-stop-filled"
      active={playingId() === value}
      tooltip={playingId() === value ? '停止试听' : '试听'}
      disabled={props.disabled}
      onClick={(e) => {
        e.stopPropagation()
        preview(value)
      }}
    />
  )

  const options = createMemo<SelectOption[]>(() => {
    const rows: SelectOption[] = [
      { value: '', label: '系统默认音色', icon: 'i-carbon-volume-up', action: previewAction('') },
    ]
    for (const v of systemVoices()) {
      rows.push({ value: v.value, label: v.label, icon: v.icon, action: previewAction(v.value) })
    }
    if (props.neural?.status === 'ready') {
      for (const v of KOKORO_ZH_VOICES) {
        const value = NEURAL_VOICE_PREFIX + v.id
        rows.push({ value, label: neuralVoiceLabel(v), icon: neuralVoiceIcon(v), action: previewAction(value) })
      }
    }
    return rows
  })

  return (
    <div class={`flex min-w-0 flex-col gap-1.5 ${props.class || ''}`}>
      <div class="flex min-w-0 items-end gap-1.5">
        <Select
          size="sm"
          class="min-w-0 flex-1"
          label={props.label}
          placeholder={props.placeholder || '系统默认音色'}
          value={props.value}
          options={options()}
          onChange={(v) => {
            stopPreview()
            props.onChange?.(v)
          }}
          disabled={props.disabled}
        />
        <div class="flex h-8 shrink-0 items-center">
          <IconButton
            size="sm"
            variant="soft"
            icon="i-carbon-play-filled"
            activeIcon="i-carbon-stop-filled"
            active={playingId() === (props.value || '')}
            tooltip={playingId() === (props.value || '') ? '停止试听' : '试听当前音色'}
            disabled={props.disabled}
            onClick={() => preview(props.value || '')}
          />
        </div>
      </div>
      <Show when={props.neural?.status === 'ready' ? undefined : props.neural}>
        {(pack) => (
          <div class="flex items-center gap-2 rounded-lg border border-[rgba(var(--brand-rgb),0.2)] bg-[var(--brand-10)] px-2.5 py-2">
            <span class="i-carbon-download shrink-0 text-sm text-[var(--brand)]" />
            <Show
              when={pack().status === 'downloading'}
              fallback={
                <>
                  <span class="min-w-0 flex-1 truncate text-xs text-[var(--text-secondary)]">
                    {pack().status === 'failed'
                      ? pack().message || '神经音色包下载失败'
                      : `离线神经音色包：8 个中文真人音色${pack().sizeText ? `（${pack().sizeText}）` : ''}`}
                  </span>
                  <Button size="sm" variant="secondary" disabled={props.disabled} onClick={() => pack().onInstall?.()}>
                    {pack().status === 'failed' ? '重试' : '下载音色包'}
                  </Button>
                </>
              }
            >
              <div class="h-1.5 min-w-0 flex-1 overflow-hidden rounded-full bg-white">
                <div
                  class="h-full rounded-full bg-[var(--brand)] transition-all"
                  style={{ width: `${Math.min(100, Math.max(0, pack().pct || 0))}%` }}
                />
              </div>
              <span class="shrink-0 text-xs font-600 text-[var(--brand)]">{Math.round(pack().pct || 0)}%</span>
            </Show>
          </div>
        )}
      </Show>
    </div>
  )
}