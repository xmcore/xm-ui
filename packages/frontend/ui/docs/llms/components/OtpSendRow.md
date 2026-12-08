# OtpSendRow

- 分类：表单输入
- 源码：`src/components/OtpSendRow/types.ts`

```ts
import { OtpSendRow } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 是 |  |
| `type` | `'phone' \| 'email'` | 是 |  |
| `account` | `string` | 是 |  |
| `onAccountInput` | `(v: string) => void` | 是 |  |
| `code` | `string` | 是 |  |
| `onCodeInput` | `(v: string) => void` | 是 |  |
| `onSendCode` | `() => void \| false \| Promise<void \| false>` | 是 |  |
| `accountPlaceholder` | `string` | 否 |  |
| `codePlaceholder` | `string` | 否 |  |
| `markRequired` | `boolean` | 否 |  |
| `onCountdownStartRegister` | `(start: () => void) => void` | 否 |  |
| `sending` | `boolean` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `layout` | `'default' \| 'authCenter'` | 否 |  |
| `enablePasswordToggle` | `boolean` | 否 |  |
| `authMode` | `OtpAuthMode` | 否 |  |
| `onAuthModeChange` | `(m: OtpAuthMode) => void` | 否 |  |
| `password` | `string` | 否 |  |
| `onPasswordInput` | `(v: string) => void` | 否 |  |
| `loginPanelSkin` | `boolean` | 否 |  |
| `modeSwitchTitleCode` | `string` | 否 |  |
| `modeSwitchTitlePassword` | `string` | 否 |  |
| `onAccountFocus` | `() => void` | 否 |  |
| `onAccountBlur` | `() => void` | 否 |  |
| `onCodeFocus` | `() => void` | 否 |  |
| `onCodeBlur` | `() => void` | 否 |  |
| `onPasswordFocus` | `() => void` | 否 |  |
| `onPasswordBlur` | `() => void` | 否 |  |
| `onCodeEnterKey` | `(e: KeyboardEvent) => void` | 否 |  |
| `onPasswordEnterKey` | `(e: KeyboardEvent) => void` | 否 |  |
