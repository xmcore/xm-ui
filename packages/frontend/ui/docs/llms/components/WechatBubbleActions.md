# WechatBubbleActions

- 分类：其他组件
- 源码：`src/components/WechatChatMessageList/WechatBubbleActions.tsx`

```ts
import { WechatBubbleActions } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `message` | `WechatChatMessageItem` | 是 |  |
| `isSelf` | `boolean` | 是 |  |
| `onAction` | `(action: WechatBubbleActionType, message: WechatChatMessageItem) => void` | 是 |  |
