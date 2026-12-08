# WechatVoiceBubble

- 分类：其他组件
- 源码：`src/components/WechatChatMessageList/WechatVoiceBubble.tsx`

```ts
import { WechatVoiceBubble } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `content` | `string` | 是 |  |
| `transText` | `string` | 否 |  |
| `isSelf` | `boolean` | 是 |  |
| `voiceId` | `string` | 否 |  |
| `onResolveVoice` | `() => Promise<string \| null \| undefined>` | 否 |  |
