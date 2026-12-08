# WechatMessageBubble

- 分类：其他组件
- 源码：`src/components/WechatChatMessageList/WechatMessageBubble.tsx`

```ts
import { WechatMessageBubble } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `message` | `WechatChatMessageItem` | 是 |  |
| `isSelf` | `boolean` | 是 |  |
| `showAvatar` | `boolean` | 否 |  |
| `showTime` | `boolean` | 否 | 默认 false：有居中时间分隔时不再在气泡下重复打点，对齐微信 |
| `flash` | `boolean` | 否 |  |
| `onImageClick` | `(url: string) => void` | 否 |  |
| `onFileClick` | `(file: { name: string; url?: string }) => void` | 否 |  |
| `onLocateTransfer` | `() => void` | 否 |  |
| `onOpenTrace` | `(message: WechatChatMessageItem) => void` | 否 | 溯源入口（单条消息的 message.onOpenTrace 优先） |
| `onRetry` | `(message: WechatChatMessageItem) => void` | 否 | 失败重试（单条消息的 message.onRetry 优先） |
| `selectable` | `boolean` | 否 | 多选模式 |
| `selected` | `boolean` | 否 |  |
| `onToggleSelect` | `(message: WechatChatMessageItem) => void` | 否 |  |
| `onContextAction` | `(action: WechatBubbleActionType, message: WechatChatMessageItem) => void` | 否 | 气泡快捷操作 |
