export type OtpAuthMode = 'code' | 'password'

export interface OtpSendRowProps {
  label: string
  type: 'phone' | 'email'
  account: string
  onAccountInput: (v: string) => void
  code: string
  onCodeInput: (v: string) => void
  onSendCode: () => void | false | Promise<void | false>
  accountPlaceholder?: string
  codePlaceholder?: string
  markRequired?: boolean
  onCountdownStartRegister?: (start: () => void) => void
  sending?: boolean
  disabled?: boolean
  class?: string
  layout?: 'default' | 'authCenter'
  enablePasswordToggle?: boolean
  authMode?: OtpAuthMode
  onAuthModeChange?: (m: OtpAuthMode) => void
  password?: string
  onPasswordInput?: (v: string) => void
  loginPanelSkin?: boolean
  modeSwitchTitleCode?: string
  modeSwitchTitlePassword?: string
  onAccountFocus?: () => void
  onAccountBlur?: () => void
  onCodeFocus?: () => void
  onCodeBlur?: () => void
  onPasswordFocus?: () => void
  onPasswordBlur?: () => void
  onCodeEnterKey?: (e: KeyboardEvent) => void
  onPasswordEnterKey?: (e: KeyboardEvent) => void
}
