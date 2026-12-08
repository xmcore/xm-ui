import { createSignal, omit, Show, merge } from '../utils/solidCompat';
import { Input, inputTrailingActionBtnClass, type InputProps } from './Input';
import { dispatchSmartInputEvent } from './Input.helpers';
import { toast } from './Toast';
import { writeSystemClipboardText } from '@xmcore/utils'

/**
 * 密码输入：底层即 {@link Input}，仅多「显隐 / 可选生成」；清除走 Input 内置逻辑，与任意普通输入框一致。
 */

export interface PasswordInputProps extends Omit<InputProps, 'type' | 'suffix' | 'suffixIcon'> {
  /** 是否显示「生成随机密码」魔棒，默认 false */
  withGenerate?: boolean
  /** 是否显示显隐眼睛，默认 true */
  showPasswordToggle?: boolean
  /** 有内容时是否使用 Input 内置清除，默认 true（通过 `clearable={true}` 与 `suffix` 同排） */
  showClear?: boolean
}

export function PasswordInput(baseProps: PasswordInputProps) {
  const props = merge(
    { withGenerate: false, showPasswordToggle: true, showClear: true } satisfies Partial<PasswordInputProps>,
    baseProps,
  )
  const others = omit(props, 'value', 'onInput', 'withGenerate', 'showPasswordToggle', 'showClear', 'class', 'onClear', 'clearable')
  const [visible, setVisible] = createSignal(false)

  const generatePassword = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
    let pwd = ''
    pwd += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.charAt(Math.floor(Math.random() * 26))
    pwd += 'abcdefghijklmnopqrstuvwxyz'.charAt(Math.floor(Math.random() * 26))
    pwd += '0123456789'.charAt(Math.floor(Math.random() * 10))
    pwd += '!@#$%^&*'.charAt(Math.floor(Math.random() * 8))
    for (let i = 0; i < 12; i++) {
      pwd += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    pwd = pwd
      .split('')
      .sort(() => 0.5 - Math.random())
      .join('')

    if (props.onInput) {
      const syntheticEvt = { currentTarget: { value: pwd }, target: { value: pwd } } as any
      dispatchSmartInputEvent(props.onInput, syntheticEvt, pwd)
    }

    setVisible(true)
    writeSystemClipboardText(pwd).then((ok) => { if (!ok) throw new Error('CLIPBOARD_WRITE_FAILED') })
      .then(() => {
        toast.success('安全密码已自动生成并复制到剪切板')
      })
      .catch(() => {
        toast.success('安全密码已生成')
      })
  }

  const inputType = () => {
    if (props.showPasswordToggle && visible()) return 'text' as const
    return 'password' as const
  }

  /** 有 suffix 时须显式 clearable 才出现内置清除；与 Password 专用 API showClear 对齐 */
  const clearableMerged = () => {
    if (props.clearable === false) return false
    if (props.clearable === true) return true
    return props.showClear
  }

  return (
    <Input
      type={inputType()}
      value={props.value}
      onInput={props.onInput}
      class={props.class}
      clearable={clearableMerged()}
      onClear={() => {
        setVisible(false)
        props.onClear?.()
      }}
      {...others}
      suffix={
        <div class="flex min-w-0 items-center justify-end gap-0.5">
          <Show when={props.withGenerate}>
            <button
              type="button"
              class={inputTrailingActionBtnClass}
              style={{ '-webkit-app-region': 'no-drag' } as { '-webkit-app-region'?: string }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={generatePassword}
              title="生成随机安全密码"
            >
              <span class="i-carbon-magic-wand text-base pointer-events-none" />
            </button>
            <div class="w-px h-3 shrink-0 bg-[var(--border,#e5e7eb)] mx-0.5" />
          </Show>
          <Show when={props.showPasswordToggle}>
            <button
              type="button"
              class={inputTrailingActionBtnClass}
              style={{ '-webkit-app-region': 'no-drag' } as { '-webkit-app-region'?: string }}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => setVisible((v) => !v)}
              title={visible() ? '隐藏密码' : '显示密码'}
            >
              <span
                class={`text-base pointer-events-none ${
                  visible() ? 'i-carbon-view-off' : 'i-carbon-view'
                }`}
              />
            </button>
          </Show>
        </div>
      }
    />
  )
}
