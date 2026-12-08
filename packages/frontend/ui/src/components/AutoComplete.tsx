/* eslint-disable @typescript-eslint/no-namespace */
import { createSignal, createMemo, createEffect, omit, Show, For } from '../utils/solidCompat';
import { clickOutside } from '../directives/clickOutside';
declare module "solid-js" {
  namespace JSX {
    interface Directives {
      clickOutside: () => void;
    }
  }
}

const _clickOutsideDirective = clickOutside;

export interface AutoCompleteOption {
  value: string
  label?: string
}

export interface AutoCompleteProps {
  value?: string
  options?: AutoCompleteOption[]
  placeholder?: string
  onChange?: (value: string) => void
  onSelect?: (value: string, option: AutoCompleteOption) => void
  onSearch?: (value: string) => void
  disabled?: boolean
  class?: string
  /** 自定义建议匹配规则，默认模糊匹配 */
  filterOption?: boolean | ((inputValue: string, option: AutoCompleteOption) => boolean)
}

export function AutoComplete(props: AutoCompleteProps) {

  const [internalInput, setInternalInput] = createSignal(props.value || '')
  const inputValue = createMemo(() => (props.value !== undefined ? props.value : internalInput()) || '')
  const setInputValue = (v: string) => setInternalInput(v)
  const [isOpen, setIsOpen] = createSignal(false)
  const [highlightedIndex, setHighlightedIndex] = createSignal(-1)

  const options = () => props.options || []

  // 筛选匹配的建议（使用 createMemo 避免每次渲染生成新数组触发 For 重新挂载）
  const filteredOptions = createMemo(() => {
    const val = inputValue().trim()
    const allOpts = options()

    if (props.filterOption === false) {
      return allOpts
    }

    if (typeof props.filterOption === 'function') {
      return allOpts.filter(opt => props.filterOption!(val, opt))
    }

    if (!val) return allOpts

    return allOpts.filter(opt =>
      (opt.label || opt.value).toLowerCase().includes(val.toLowerCase())
    )
  })

  const handleInput = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
    const val = e.currentTarget.value
    setInputValue(val)
    setHighlightedIndex(-1)
    
    if (val) {
      setIsOpen(true)
    } else {
      setIsOpen(false)
    }

    props.onChange?.(val)
    props.onSearch?.(val)
  }

  const handleSelect = (option: AutoCompleteOption) => {
    setInputValue(option.value)
    setIsOpen(false)
    setHighlightedIndex(-1)
    props.onChange?.(option.value)
    props.onSelect?.(option.value, option)
  }

  const handleFocus = () => {
    if (filteredOptions().length > 0 && !props.disabled) {
      setIsOpen(true)
    }
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (props.disabled) return
    const opts = filteredOptions()
    if (opts.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      if (!isOpen()) {
        setIsOpen(true)
        setHighlightedIndex(0)
      } else {
        setHighlightedIndex(prev => (prev + 1) % opts.length)
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (isOpen()) {
        setHighlightedIndex(prev => (prev - 1 + opts.length) % opts.length)
      }
    } else if (e.key === 'Enter') {
      if (isOpen() && highlightedIndex() >= 0 && highlightedIndex() < opts.length) {
        e.preventDefault()
        handleSelect(opts[highlightedIndex()])
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false)
    }
  }

  return (
    <div
      class={`relative inline-block w-64 ${props.class || ''}`}
      ref={clickOutside(() => setIsOpen(false))}
    >
      <input
        type="text"
        disabled={props.disabled}
        placeholder={props.placeholder}
        value={inputValue()}
        onInput={handleInput}
        onFocus={handleFocus}
        onKeyDown={handleKeyDown}
        class={`w-full px-3 py-2 border rounded-xl shadow-sm text-sm transition-all duration-200 outline-none bg-[var(--bg-input)] text-[var(--text-primary)] ${
          props.disabled
            ? 'opacity-50 cursor-not-allowed border-[var(--border)]'
            : isOpen()
              ? 'border-[var(--product-brand)] ring-2 ring-[var(--product-brand-glow)]'
              : 'border-[var(--border)] hover:border-[var(--border-active)]'
        }`}
      />

      <Show when={isOpen() && filteredOptions().length > 0}>
        <div
          class="absolute left-0 right-0 mt-2 max-h-60 overflow-y-auto border border-[var(--border-subtle)] rounded-xl shadow-lg z-50 py-1 bg-white animate-fade-in"
        >
          <For keyed={false} each={filteredOptions()}>
            {(opt, idx) => (
              <div
                onClick={() => handleSelect(opt())}
                onMouseEnter={() => setHighlightedIndex(idx)}
                class={`px-3 py-2 text-sm cursor-pointer select-none transition-colors duration-150 ${
                  highlightedIndex() === idx
                    ? 'bg-[var(--brand-10)] text-[var(--brand)] font-semibold'
                    : 'text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {opt().label || opt().value}
              </div>
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}
