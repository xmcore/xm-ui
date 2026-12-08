import { createMemo, omit, merge, JSX, createSignal, Show } from '../utils/solidCompat';
/**
 * InputNumber — 数字输入框组件 (生态级基准原子零件)
 *
 * 具有增加/减少按钮的数字输入控件，支持上下限约束、步长控制、精度约束，
 * 以及容器空间自适应、紧凑模式与加减按钮尺寸自定义。
 */

export interface InputNumberProps {
  value?: number
  onChange?: (val: number) => void
  min?: number
  max?: number
  step?: number
  precision?: number
  disabled?: boolean
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
  placeholder?: string
  class?: string
  style?: JSX.CSSProperties | string
  compact?: boolean
  buttonWidth?: number | string
  hideButtons?: boolean
}

export function InputNumber(props: InputNumberProps) {
  const merged = merge({
    min: -Infinity,
    max: Infinity,
    step: 1,
    disabled: false,
    readonly: false,
    size: 'sm' as const,
    placeholder: '',
    compact: false,
    hideButtons: false,
  }, props)

  const others = omit(
    merged,
    'value', 'onChange', 'min', 'max', 'step', 'precision',
    'disabled', 'readonly', 'size', 'placeholder', 'class', 'style',
    'compact', 'buttonWidth', 'hideButtons'
  )

  const formatValue = (num: number): string => {
    if (isNaN(num)) return ''
    if (merged.precision !== undefined) {
      return num.toFixed(merged.precision)
    }
    return String(num)
  }

  const [userDraft, setUserDraft] = createSignal<string | null>(null)
  const inputValue = createMemo(() => {
    const draft = userDraft()
    if (draft !== null) return draft
    if (merged.value !== undefined && merged.value !== null) {
      return formatValue(merged.value)
    }
    return ''
  })
  const setInputValue = (val: string) => setUserDraft(val)

  const getValidValue = (val: number): number => {
    let nextVal = val
    if (isNaN(nextVal)) return 0
    nextVal = Math.max(merged.min, Math.min(merged.max, nextVal))
    if (merged.precision !== undefined) {
      nextVal = parseFloat(nextVal.toFixed(merged.precision))
    }
    return nextVal
  }

  const triggerChange = (newVal: number) => {
    if (merged.disabled || merged.readonly) return
    const finalVal = getValidValue(newVal)
    setUserDraft(null)
    if (merged.onChange) {
      merged.onChange(finalVal)
    }
  }

  const handleStep = (direction: 'up' | 'down') => {
    if (merged.disabled || merged.readonly) return
    const current = parseFloat(inputValue()) || 0
    const stepVal = direction === 'up' ? merged.step : -merged.step
    triggerChange(current + stepVal)
  }

  const handleInput = (e: Event & { currentTarget: HTMLInputElement }) => {
    const rawVal = e.currentTarget.value
    setInputValue(rawVal)
  }

  const handleBlur = (e: FocusEvent & { currentTarget: HTMLInputElement }) => {
    const parsed = parseFloat(e.currentTarget.value)
    if (isNaN(parsed)) {
      setUserDraft(null)
    } else {
      triggerChange(parsed)
    }
  }

  const sizeClasses = () => {
    switch (merged.size) {
      case 'md':
        return 'h-10 text-[14px] rounded-[12px]'
      case 'lg':
        return 'h-12 text-[15px] rounded-[14px]'
      default:
        return 'h-8 text-[12px] sm:text-[13px] rounded-[var(--radius-control,10px)]'
    }
  }

  const buttonStyle = () => {
    if (typeof merged.buttonWidth === 'number') {
      return { width: `${merged.buttonWidth}px`, 'min-width': `${merged.buttonWidth}px` }
    }
    return undefined
  }

  const buttonWidthClass = () => {
    if (typeof merged.buttonWidth === 'string') {
      return merged.buttonWidth
    }
    if (merged.compact) {
      return 'w-5 min-w-[20px]'
    }
    switch (merged.size) {
      case 'md':
        return 'w-8 min-w-[28px]'
      case 'lg':
        return 'w-10 min-w-[34px]'
      default:
        return 'w-6 min-w-[22px]'
    }
  }

  const inputWidthClass = () => {
    if (merged.compact) return 'min-w-[28px] w-8 px-0.5'
    switch (merged.size) {
      case 'md':
        return 'min-w-[44px] w-12 px-1.5'
      case 'lg':
        return 'min-w-[52px] w-14 px-2'
      default:
        return 'min-w-[38px] w-10 px-1'
    }
  }

  const iconSizeClass = () => {
    if (merged.compact) return 'text-[10px]'
    switch (merged.size) {
      case 'md':
        return 'text-sm'
      case 'lg':
        return 'text-base'
      default:
        return 'text-[11px]'
    }
  }

  return (
    <div 
      class={`
        inline-flex items-center min-w-0 border border-[var(--border,#e5e7eb)] hover:border-[var(--border-active,#d1d5db)]
        bg-[var(--bg-input,var(--bg-card,#fff))] text-[var(--text-primary)] transition-all overflow-hidden
        ${sizeClasses()}
        ${merged.disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${merged.class || ''}
      `}
      style={merged.style as any}
      {...others}
    >
      {/* 减少按钮 */}
      <Show when={!merged.hideButtons}>
        <button
          type="button"
          tabindex="-1"
          disabled={merged.disabled || merged.readonly || (parseFloat(inputValue()) <= merged.min)}
          onClick={() => handleStep('down')}
          style={buttonStyle()}
          class={`
            h-full shrink-0 flex items-center justify-center border-r border-[var(--border,#e5e7eb)]
            text-[var(--text-muted)] hover:bg-[rgba(0,0,0,0.05)] hover:text-[var(--text-primary)] active:scale-95 transition-all outline-none cursor-pointer select-none
            disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent
            ${buttonWidthClass()}
          `}
        >
          <span class={`i-carbon-subtract ${iconSizeClass()}`} />
        </button>
      </Show>

      {/* 输入框：flex-1 自适应剩余空间，同时在 inline-flex 下保底宽度防塌陷为 0 */}
      <input
        type="text"
        disabled={merged.disabled}
        readOnly={merged.readonly}
        placeholder={merged.placeholder}
        value={inputValue()}
        onInput={handleInput}
        onBlur={handleBlur}
        class={`
          flex-1 h-full bg-transparent border-0 outline-none text-center font-mono font-medium
          text-[var(--text-primary)] disabled:cursor-not-allowed
          ${inputWidthClass()}
        `}
      />

      {/* 增加按钮 */}
      <Show when={!merged.hideButtons}>
        <button
          type="button"
          tabindex="-1"
          disabled={merged.disabled || merged.readonly || (parseFloat(inputValue()) >= merged.max)}
          onClick={() => handleStep('up')}
          style={buttonStyle()}
          class={`
            h-full shrink-0 flex items-center justify-center border-l border-[var(--border,#e5e7eb)]
            text-[var(--text-muted)] hover:bg-[rgba(0,0,0,0.05)] hover:text-[var(--text-primary)] active:scale-95 transition-all outline-none cursor-pointer select-none
            disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent
            ${buttonWidthClass()}
          `}
        >
          <span class={`i-carbon-add ${iconSizeClass()}`} />
        </button>
      </Show>
    </div>
  )
}

export default InputNumber
