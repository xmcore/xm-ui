/* eslint-disable @typescript-eslint/no-namespace */
import { createSignal, createMemo, omit, Show, For } from '../utils/solidCompat';
import { clickOutside } from '../directives/clickOutside';
declare module "solid-js" {
  namespace JSX {
    interface Directives {
      clickOutside: () => void;
    }
  }
}

const _clickOutsideDirective = clickOutside;

export interface MentionOption {
  value: string
  label?: string
  avatar?: string
  disabled?: boolean
}

export interface MentionsProps {
  options: MentionOption[]
  value?: string
  placeholder?: string
  prefix?: string | string[]
  split?: string
  rows?: number
  disabled?: boolean
  onChange?: (value: string) => void
  onSelect?: (option: MentionOption, prefix: string) => void
  class?: string
}

export function Mentions(props: MentionsProps) {

  const [text, setText] = createSignal(props.value || '')
  const [isOpen, setIsOpen] = createSignal(false)
  const [searchQuery, setSearchQuery] = createSignal('')
  const [activePrefix, setActivePrefix] = createSignal('@')
  const [highlightedIndex, setHighlightedIndex] = createSignal(0)
  const [cursorPosition, setCursorPosition] = createSignal(0)

  let textareaRef: HTMLTextAreaElement | undefined

  const prefixes = () => {
    if (!props.prefix) return ['@']
    return Array.isArray(props.prefix) ? props.prefix : [props.prefix]
  }

  const splitChar = () => props.split || ' '

  const filteredOptions = createMemo(() => {
    const q = searchQuery().toLowerCase()
    return props.options.filter(opt => {
      const matchLabel = opt.label ? opt.label.toLowerCase().includes(q) : false
      const matchValue = opt.value.toLowerCase().includes(q)
      return matchLabel || matchValue
    })
  })

  const handleInput = (e: InputEvent & { currentTarget: HTMLTextAreaElement }) => {
    const val = e.currentTarget.value
    const pos = e.currentTarget.selectionStart || 0
    setText(val)
    setCursorPosition(pos)
    props.onChange?.(val)

    // 检测光标前字符，判断是否触发提及
    const textBeforeCursor = val.slice(0, pos)
    let foundTrigger = false

    for (const p of prefixes()) {
      const lastPrefixIndex = textBeforeCursor.lastIndexOf(p)
      if (lastPrefixIndex !== -1) {
        // 确保前缀是在开头，或者前缀前面是空白字符
        const charBeforePrefix = textBeforeCursor[lastPrefixIndex - 1]
        if (lastPrefixIndex === 0 || /\s/.test(charBeforePrefix)) {
          const query = textBeforeCursor.slice(lastPrefixIndex + p.length)
          // query 中不应包含空格，否则认为结束搜索
          if (!/\s/.test(query)) {
            setActivePrefix(p)
            setSearchQuery(query)
            setIsOpen(true)
            setHighlightedIndex(0)
            foundTrigger = true
            break
          }
        }
      }
    }

    if (!foundTrigger) {
      setIsOpen(false)
    }
  }

  const handleSelect = (option: MentionOption) => {
    if (option.disabled || props.disabled) return

    const fullText = text()
    const pos = cursorPosition()
    const textBeforeCursor = fullText.slice(0, pos)
    const textAfterCursor = fullText.slice(pos)
    
    const p = activePrefix()
    const lastPrefixIndex = textBeforeCursor.lastIndexOf(p)

    if (lastPrefixIndex !== -1) {
      const newTextBefore = textBeforeCursor.slice(0, lastPrefixIndex) + p + option.value + splitChar()
      const newFullText = newTextBefore + textAfterCursor
      
      setText(newFullText)
      props.onChange?.(newFullText)
      props.onSelect?.(option, p)
      setIsOpen(false)

      // 重新对齐光标
      setTimeout(() => {
        if (textareaRef) {
          textareaRef.focus()
          const newPos = newTextBefore.length
          textareaRef.setSelectionRange(newPos, newPos)
        }
      }, 0)
    }
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (!isOpen() || filteredOptions().length === 0) return

    const opts = filteredOptions()
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlightedIndex(prev => (prev + 1) % opts.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlightedIndex(prev => (prev - 1 + opts.length) % opts.length)
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      if (opts[highlightedIndex()]) {
        e.preventDefault()
        handleSelect(opts[highlightedIndex()])
      }
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setIsOpen(false)
    }
  }

  return (
    <div
      class={`relative inline-block w-full ${props.class || ''}`}
      ref={clickOutside(() => setIsOpen(false))}
    >
      <textarea
        ref={textareaRef}
        disabled={props.disabled}
        placeholder={props.placeholder}
        rows={props.rows || 3}
        value={text()}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        class={`w-full px-3 py-2 border rounded-xl shadow-sm text-sm transition-all duration-200 outline-none resize-y bg-[var(--bg-input,#fff)] text-[var(--text-primary)] ${
          props.disabled
            ? 'opacity-50 cursor-not-allowed border-[var(--border)]'
            : isOpen()
              ? 'border-[var(--brand)] ring-2 ring-[var(--brand-20)]'
              : 'border-[var(--border)] hover:border-[var(--border-active)]'
        }`}
      />

      {/* 提及选择面板 */}
      <Show when={isOpen() && filteredOptions().length > 0}>
        <div
          class="absolute left-0 bottom-full mb-2 w-60 max-h-48 overflow-y-auto border border-[var(--border-subtle)] rounded-xl shadow-lg z-50 py-1 bg-white animate-fade-in"
        >
          <For keyed={false} each={filteredOptions()}>
            {(opt, idx) => (
              <div
                onClick={() => handleSelect(opt())}
                onMouseEnter={() => setHighlightedIndex(idx)}
                class={`flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer select-none transition-colors duration-150 ${
                  highlightedIndex() === idx
                    ? 'bg-[var(--brand-10)] text-[var(--brand)] font-semibold'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <Show when={opt().avatar} fallback={
                  <div class="w-5 h-5 rounded-full bg-[var(--brand-10)] text-[var(--brand)] flex items-center justify-center text-[10px] font-bold">
                    {opt().value[0].toUpperCase()}
                  </div>
                }>
                  <img src={opt().avatar} class="w-5 h-5 rounded-full object-cover" alt="avatar" />
                </Show>
                <div class="flex flex-col min-w-0">
                  <span class="truncate font-medium">{opt().label || opt().value}</span>
                  <Show when={opt().label}>
                    <span class="text-[10px] text-gray-400 truncate">@{opt().value}</span>
                  </Show>
                </div>
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
