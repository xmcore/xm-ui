# AdvancedChannelConfig

- 分类：其他组件
- 源码：`src/components/ChannelConnector/AdvancedChannelConfig.tsx`

```ts
import { AdvancedChannelConfig } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `platform` | `'qq' \| 'wechat' \| 'whatsapp'` | 是 |  |
| `httpEndpoint` | `string` | 是 |  |
| `setHttpEndpoint` | `(val: string) => void` | 是 |  |
| `accessToken` | `string` | 是 |  |
| `setAccessToken` | `(val: string) => void` | 是 |  |
| `accountNumber` | `string` | 是 |  |
| `setAccountNumber` | `(val: string) => void` | 是 |  |
| `nickname` | `string` | 是 |  |
| `setNickname` | `(val: string) => void` | 是 |  |
| `isTesting` | `boolean` | 是 |  |
| `onTest` | `() => void` | 是 |  |
| `testResult` | `{ success: boolean; msg: string } \| null` | 是 |  |
