/**
 * @xmcore/ui 微信与 Snipaste 级全局快捷键录制器组件 (HotkeyRecorder)
 * 1. 点击进入键盘物理级监听录制态，支持修饰键与任意主键组合；
 * 2. 支持独立 Key Badge 拟物徽章高精渲染，提供一键清除与 Esc 取消；
 * 3. 严格遵循星码行空规范：单文件 ≤ 300 行限额 (铁律 35)，无 CSS 斜杠透明度 (铁律 8)。
 */
import { createSignal, createMemo, onCleanup, Show, For } from 'solid-js'

export interface HotkeyRecorderProps {
  value?: string
  defaultValue?: string
  placeholder?: string
  disabled?: boolean
  allowClear?: boolean
  size?: 'sm' | 'md'
  theme?: 'light' | 'dark'
  onChange?: (shortcut: string) => void
  class?: string
}

export function HotkeyRecorder(props: HotkeyRecorderProps) {
  const [isRecording, setIsRecording] = createSignal(false)

  const isDark = createMemo(() => props.theme === 'dark')
  const shortcutValue = createMemo(() => props.value || '')

  // 将快捷键字符串拆分为单个按键徽章展示 (如 "Alt + A" -> ["Alt", "A"])
  const keyBadges = createMemo(() => {
    const val = shortcutValue().trim()
    if (!val) return []
    // 兼容 "Alt + A" 或 "Control+Alt+Space" 两种常见分隔符
    return val
      .split(/\s*\+\s*/)
      .map((k) => {
        const item = k.trim()
        if (item.toLowerCase() === 'control') return 'Ctrl'
        if (item.toLowerCase() === 'super' || item.toLowerCase() === 'meta') return 'Win'
        return item
      })
      .filter(Boolean)
  })

  const startRecording = (e: MouseEvent) => {
    e.stopPropagation()
    if (props.disabled) return
    setIsRecording(true)
    window.addEventListener('keydown', handleKeyDown, true)
  }

  const stopRecording = () => {
    setIsRecording(false)
    window.removeEventListener('keydown', handleKeyDown, true)
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    e.preventDefault()
    e.stopPropagation()

    const key = e.key
    if (key === 'Escape') {
      stopRecording()
      return
    }

    // 单独按修饰键时先不收录为终态
    if (['Control', 'Alt', 'Shift', 'Meta'].includes(key)) {
      return
    }

    const parts: string[] = []
    if (e.ctrlKey) parts.push('Ctrl')
    if (e.altKey) parts.push('Alt')
    if (e.shiftKey) parts.push('Shift')
    if (e.metaKey) parts.push('Win')

    let keyName = key
    if (key === ' ') {
      keyName = 'Space'
    } else if (key === 'ArrowUp') {
      keyName = 'Up'
    } else if (key === 'ArrowDown') {
      keyName = 'Down'
    } else if (key === 'ArrowLeft') {
      keyName = 'Left'
    } else if (key === 'ArrowRight') {
      keyName = 'Right'
    } else if (key.length === 1) {
      keyName = key.toUpperCase()
    }

    parts.push(keyName)
    const finalShortcut = parts.join(' + ')

    props.onChange?.(finalShortcut)
    stopRecording()
  }

  const handleClear = (e: MouseEvent) => {
    e.stopPropagation()
    if (props.disabled) return
    props.onChange?.('')
  }

  onCleanup(() => {
    window.removeEventListener('keydown', handleKeyDown, true)
  })

  return (
    <div
      class={`relative inline-flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg border transition-all select-none cursor-pointer text-xs ${
        isDark()
          ? isRecording()
            ? 'bg-[#18181b] border-[var(--brand)] shadow-[0_0_12px_rgba(var(--brand-rgb),0.35)] text-white'
            : shortcutValue()
            ? 'bg-[rgba(255,255,255,0.06)] border-[rgba(255,255,255,0.14)] text-white hover:border-[rgba(255,255,255,0.25)]'
            : 'bg-[rgba(255,255,255,0.02)] border-dashed border-[rgba(255,255,255,0.12)] text-[rgba(255,255,255,0.4)]'
          : isRecording()
          ? 'bg-white border-[var(--brand)] shadow-[0_0_12px_rgba(var(--brand-rgb),0.25)] text-[#111827]'
          : shortcutValue()
          ? 'bg-[#ffffff] border-[#d1d5db] text-[#111827] hover:border-[#9ca3af] hover:shadow-sm'
          : 'bg-[#f9fafb] border-dashed border-[#d1d5db] text-[#9ca3af]'
      } ${props.disabled ? 'opacity-50 cursor-not-allowed' : ''} ${props.class || ''}`}
      onClick={startRecording}
      title={isRecording() ? '正在录制快捷键，按 Esc 取消' : '点击录制新快捷键'}
    >
      <div class="flex items-center gap-1.5 flex-wrap">
        <Show
          when={isRecording()}
          fallback={
            <Show
              when={keyBadges().length > 0}
              fallback={
                <span class="text-xs text-[#9ca3af] italic">
                  {props.placeholder || '未设置快捷键 (点击录制)'}
                </span>
              }
            >
              <For keyed={false} each={keyBadges()}>
                {(badge, idx) => (
                  <span class="inline-flex items-center gap-1">
                    <kbd
                      class={`px-1.5 py-0.5 rounded text-[11px] font-mono font-bold tracking-wide shadow-sm border ${
                        isDark()
                          ? 'bg-[rgba(255,255,255,0.12)] border-[rgba(255,255,255,0.2)] text-white'
                          : 'bg-[#f3f4f6] border-[#e5e7eb] text-[#374151]'
                      }`}
                    >
                      {badge()}
                    </kbd>
                    <Show when={idx < keyBadges().length - 1}>
                      <span class={`text-[10px] font-bold ${isDark() ? 'text-[rgba(255,255,255,0.4)]' : 'text-[#9ca3af]'}`}>
                        +
                      </span>
                    </Show>
                  </span>
                )}
              </For>
            </Show>
          }
        >
          <span class="inline-flex items-center gap-1.5 text-[var(--brand)] font-medium animate-pulse">
            <span class="i-carbon-keyboard text-sm" />
            <span>请按下快捷键组合... (Esc 取消)</span>
          </span>
        </Show>
      </div>

      {/* 清除按钮 */}
      <Show when={props.allowClear !== false && shortcutValue() && !isRecording() && !props.disabled}>
        <button
          type="button"
          onClick={handleClear}
          class={`p-0.5 rounded hover:bg-[rgba(239,68,68,0.15)] hover:text-[#ef4444] transition-colors ml-1 ${
            isDark() ? 'text-[rgba(255,255,255,0.4)]' : 'text-[#9ca3af]'
          }`}
          title="清除快捷键"
        >
          <span class="i-carbon-close text-xs block" />
        </button>
      </Show>
    </div>
  )
}
