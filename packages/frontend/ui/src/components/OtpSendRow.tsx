import { createSignal, Show, merge } from '../utils/solidCompat';
import { normalizeCnMobileInput } from '@xmcore/utils';
import { Input } from './Input';
import { Button } from './Button';
import { PasswordInput } from './PasswordInput';
import { useOtpCountDown } from './OtpSendRow/useOtpCountDown';
import type { OtpAuthMode, OtpSendRowProps } from './OtpSendRow/types';
export type { OtpAuthMode, OtpSendRowProps };

export function OtpSendRow(_props: OtpSendRowProps) {
  const props = merge(
    { modeSwitchTitleCode: '切换至密码登录', type: 'phone' as const, account: '', code: '' },
    _props,
  )

  const [uncontrolledMode, setUncontrolledMode] = createSignal<OtpAuthMode>('code')
  const authMode = () =>
    props.authMode !== undefined ? props.authMode : uncontrolledMode()
  const setAuthMode = (m: OtpAuthMode) => {
    if (props.onAuthModeChange) props.onAuthModeChange(m)
    else setUncontrolledMode(m)
  }

  const { countdown, startCountdown } = useOtpCountDown(props.onCountdownStartRegister)

  const handleSend = async () => {
    if (countdown() > 0 || props.sending) return
    try {
      const r = await Promise.resolve(props.onSendCode?.())
      if (r !== false) {
        startCountdown()
      }
    } catch {
      /* 业务层 toast */
    }
  }

  const accountHandler = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
    let v = e.currentTarget.value
    if (props.type === 'phone') v = normalizeCnMobileInput(v)
    props.onAccountInput?.(v)
  }

  const codeHandler = (e: InputEvent & { currentTarget: HTMLInputElement }) => {
    const v = e.currentTarget.value.replace(/\D/g, '').slice(0, 6)
    props.onCodeInput?.(v)
  }

  const sendDisabled = () => {
    const acc = props.account ?? ''
    return (
      props.disabled ||
      props.sending ||
      countdown() > 0 ||
      (props.type === 'phone' ? !/^1\d{10}$/.test(acc) : !acc.includes('@'))
    )
  }

  const codePh = () => props.codePlaceholder || (props.layout === 'authCenter' ? '请输入验证码' : '验证码')

  const skin = () => !!props.loginPanelSkin
  const modeSwitchTitle = () => {
    if (authMode() === 'code') {
      return props.modeSwitchTitleCode
    }
    return props.modeSwitchTitlePassword
      ? props.modeSwitchTitlePassword
      : props.type === 'email'
        ? '切换至邮箱验证码'
        : '切换至短信验证码'
  }

  const accountLabelClass = () =>
    skin() ? 'xm-lp-label' : 'text-sm font-500 text-[var(--text-secondary)] ml-1 block'
  const accountGroupClass = () => (skin() ? 'xm-lp-form-group' : 'flex flex-col gap-1 mb-5')
  const secondGroupClass = () =>
    skin() ? 'xm-lp-form-group xm-lp-form-group-margin' : 'flex flex-col gap-1'
  const secondLabelClass = () => (skin() ? 'xm-lp-label' : 'text-sm font-500 text-[var(--text-secondary)] ml-1 block')
  const inputFlexClass = () => (skin() ? 'xm-lp-input-flex-1' : 'min-w-0 flex-1 !font-mono')
  const rowClass = () =>
    props.enablePasswordToggle && skin() ? 'xm-lp-input-row' : 'flex gap-2 items-stretch'
  const sendBtnClass = () => {
    if (skin() && props.enablePasswordToggle) {
      return 'xm-btn-primary xm-lp-btn-shrink'
    }
    if (props.layout === 'authCenter' && !props.enablePasswordToggle) {
      return '!h-8 shrink-0 !px-3 !text-[13px] !min-w-[6.5rem] !shadow-none'
    }
    return 'shrink-0 sm:min-w-[7.5rem]'
  }
  const modeBtnClass = () => (skin() ? 'xm-btn-secondary xm-lp-btn-icon-mode' : undefined)

  const defaultBlock = () => (
    <>
      <span class="text-sm font-500 text-[var(--text-secondary)]">
        <Show when={props.markRequired}>
          <span class="text-[var(--danger,#ef4444)] mr-1">*</span>
        </Show>
        {props.label}
      </span>
      <Input
        type={props.type === 'email' ? 'email' : 'tel'}
        placeholder={props.accountPlaceholder}
        value={props.account}
        valueTransform={props.type === 'phone' ? normalizeCnMobileInput : undefined}
        onInput={accountHandler}
        disabled={props.disabled}
      />
      <div class="flex flex-wrap items-stretch gap-2 sm:flex-nowrap">
        <Input
          type="text"
          inputMode="numeric"
          autocomplete="one-time-code"
          placeholder={codePh()}
          class="min-w-0 flex-1 !font-mono"
          value={props.code}
          valueTransform={(v) => v.replace(/\D/g, '').slice(0, 6)}
          onInput={codeHandler}
          disabled={props.disabled}
        />
        <Button
          type="button"
          variant="secondary"
          size="md"
          class="shrink-0 sm:min-w-[7.5rem]"
          disabled={sendDisabled()}
          loading={props.sending}
          onClick={() => void handleSend()}
        >
          <Show when={countdown() > 0} fallback="获取验证码">
            {countdown()}s
          </Show>
        </Button>
      </div>
    </>
  )

  const authCenterSecondLabel = () =>
    props.enablePasswordToggle
      ? authMode() === 'code'
        ? '验证码'
        : '密码'
      : '验证码'

  const authCenterBlock = () => (
    <>
      <div class={accountGroupClass()}>
        <label class={accountLabelClass()}>
          <Show when={props.markRequired}>
            <span class="text-[var(--danger,#ef4444)] mr-0.5">*</span>
          </Show>
          {props.label}
        </label>
        <Input
          type={props.type === 'email' ? 'email' : 'tel'}
          placeholder={props.accountPlaceholder}
          value={props.account}
          valueTransform={props.type === 'phone' ? normalizeCnMobileInput : undefined}
          onInput={accountHandler}
          disabled={props.disabled}
          onFocus={() => props.onAccountFocus?.()}
          onBlur={() => props.onAccountBlur?.()}
        />
      </div>
      <div class={secondGroupClass()}>
        <label class={secondLabelClass()}>{authCenterSecondLabel()}</label>
        <div class={rowClass()}>
          <Show
            when={!props.enablePasswordToggle || authMode() === 'code'}
            fallback={
              <>
                <PasswordInput
                  value={props.password ?? ''}
                  placeholder="请输入密码"
                  onInput={(e) => props.onPasswordInput?.(e.currentTarget.value)}
                  onFocus={() => props.onPasswordFocus?.()}
                  onBlur={() => props.onPasswordBlur?.()}
                  class={inputFlexClass()}
                  disabled={props.disabled}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      props.onPasswordEnterKey?.(e)
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  class={modeBtnClass()}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    setAuthMode('code')
                  }}
                  title={modeSwitchTitle()}
                >
                  <span
                    class={props.type === 'email' ? 'i-carbon-email' : 'i-carbon-chat'}
                    style={{ 'font-size': '1.125rem', 'pointer-events': 'none' }}
                  />
                </Button>
              </>
            }
          >
            <Input
              type="text"
              inputMode="numeric"
              autocomplete="one-time-code"
              placeholder={codePh()}
              class={inputFlexClass()}
              value={props.code}
              valueTransform={(v) => v.replace(/\D/g, '').slice(0, 6)}
              onInput={codeHandler}
              disabled={props.disabled}
              onFocus={() => props.onCodeFocus?.()}
              onBlur={() => props.onCodeBlur?.()}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  props.onCodeEnterKey?.(e)
                }
              }}
            />
            <Button
              type="button"
              variant="primary"
              size="md"
              class={sendBtnClass()}
              disabled={sendDisabled()}
              loading={props.sending}
              onClick={() => void handleSend()}
            >
              <Show when={countdown() > 0} fallback="获取验证码">
                {countdown()}s
              </Show>
            </Button>
            <Show when={props.enablePasswordToggle}>
              <Button
                type="button"
                variant="secondary"
                size="md"
                class={modeBtnClass()}
                onPointerDown={(e) => {
                  e.preventDefault()
                  setAuthMode('password')
                }}
                title={modeSwitchTitle()}
              >
                <span class="i-carbon-password" style={{ 'font-size': '1.125rem', 'pointer-events': 'none' }} />
              </Button>
            </Show>
          </Show>
        </div>
      </div>
    </>
  )

  return (
    <div
      class={
        props.layout === 'authCenter' ? `flex flex-col ${props.class || ''}` : `flex flex-col gap-1.5 ${props.class || ''}`
      }
    >
      <Show when={props.layout === 'authCenter'} fallback={defaultBlock()}>
        {authCenterBlock()}
      </Show>
    </div>
  )
}
