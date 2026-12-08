import { createMemo, createEffect, JSX, For, createSignal } from '../utils/solidCompat';
export interface OTPCodeProps {
  length?: number
  value?: string
  onChange?: (val: string) => void
  onComplete?: (val: string) => void
  disabled?: boolean
  class?: string
}

export function OTPCode(props: OTPCodeProps) {
  const len = () => props.length || 6
  const [internalCode, setInternalCode] = createSignal<string[]>(Array(len()).fill(''))
  const code = createMemo(() => {
    if (props.value !== undefined) {
      const val = props.value || ''
      const arr = val.split('').slice(0, len())
      const res = Array(len()).fill('')
      for (let i = 0; i < len(); i++) {
        res[i] = arr[i] || ''
      }
      return res
    }
    return internalCode()
  })
  const setCode = (c: string[]) => setInternalCode(c)
  const inputRefs: HTMLInputElement[] = []

  const triggerChange = (newVal: string[]) => {
    const combined = newVal.join('')
    if (props.onChange) {
      props.onChange(combined)
    }
    if (combined.length === len() && props.onComplete) {
      props.onComplete(combined)
    }
  }

  const handleInput = (e: InputEvent, idx: number) => {
    const target = e.target as HTMLInputElement
    const inputVal = target.value.replace(/[^0-9]/g, '') // only allow digits
    
    const newCode = [...code()]
    newCode[idx] = inputVal.slice(-1) // keep last digit
    setCode(newCode)
    triggerChange(newCode)

    if (inputVal && idx < len() - 1) {
      inputRefs[idx + 1]?.focus()
    }
  }

  const handleKeyDown = (e: KeyboardEvent, idx: number) => {
    if (e.key === 'Backspace') {
      const newCode = [...code()]
      if (!newCode[idx] && idx > 0) {
        newCode[idx - 1] = ''
        setCode(newCode)
        triggerChange(newCode)
        inputRefs[idx - 1]?.focus()
        e.preventDefault()
      } else if (newCode[idx]) {
        newCode[idx] = ''
        setCode(newCode)
        triggerChange(newCode)
      }
    } else if (e.key === 'ArrowLeft' && idx > 0) {
      inputRefs[idx - 1]?.focus()
      e.preventDefault()
    } else if (e.key === 'ArrowRight' && idx < len() - 1) {
      inputRefs[idx + 1]?.focus()
      e.preventDefault()
    }
  }

  const handlePaste = (e: ClipboardEvent, idx: number) => {
    e.preventDefault()
    if (props.disabled) return

    const pasteData = e.clipboardData?.getData('text') || ''
    const cleanDigits = pasteData.replace(/[^0-9]/g, '').slice(0, len() - idx)
    
    if (cleanDigits) {
      const newCode = [...code()]
      for (let i = 0; i < cleanDigits.length; i++) {
        if (idx + i < len()) {
          newCode[idx + i] = cleanDigits[i]
        }
      }
      setCode(newCode)
      triggerChange(newCode)
      
      const focusIndex = Math.min(idx + cleanDigits.length, len() - 1)
      inputRefs[focusIndex]?.focus()
    }
  }

  return (
    <div class={`flex gap-3 justify-center items-center select-none ${props.class || ''}`}>
      <For keyed={false} each={code()}>
        {(char, index) => (
          <input
            type="text"
            pattern="[0-9]*"
            inputMode="numeric"
            maxLength={1}
            value={char()}
            ref={(el) => (inputRefs[index] = el)}
            disabled={props.disabled}
            onInput={(e: any) => handleInput(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={(e) => handlePaste(e, index)}
            class={`w-12 h-14 text-center text-xl font-700 rounded-xl bg-slate-100 border transition-all duration-200 outline-none ${props.disabled ? 'opacity-40 cursor-not-allowed border-slate-200 ' : 'border-slate-200 hover:border-slate-300 :border-[rgba(255,255,255,0.2)] focus:border-[var(--brand)] focus:bg-[var(--brand-5)] focus:scale-105 focus:shadow-[0_0_12px_var(--brand-glow)] focus:ring-1 focus:ring-[var(--brand-20)]'} text-[var(--text-primary)]`}
          />
        )}
      </For>
    </div>
  )
}
