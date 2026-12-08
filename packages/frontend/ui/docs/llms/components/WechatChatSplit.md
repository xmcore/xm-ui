# WechatChatSplit

- 分类：其他组件
- 源码：`src/components/WechatChatSplit/WechatChatSplit.tsx`

```ts
import { WechatChatSplit } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `sessions` | `WechatSessionItem[]` | 是 |  |
| `activeId` | `string \| null` | 否 |  |
| `onSelect` | `(item: WechatSessionItem) => void` | 否 |  |
| `showSessionList` | `boolean` | 否 | 是否显示左侧会话列表；未传时智能判断（仅 sessions.length > 1 时显示） |
| `listEmptyText` | `string` | 否 |  |
| `messages` | `WechatChatMessageItem[] \| (() => WechatChatMessageItem[])` | 是 |  |
| `loading` | `WechatChatMessageListProps['loading']` | 否 |  |
| `sessionId` | `string` | 否 |  |
| `targetId` | `string \| number \| null` | 否 |  |
| `hasMore` | `WechatChatMessageListProps['hasMore']` | 否 |  |
| `loadingMore` | `WechatChatMessageListProps['loadingMore']` | 否 |  |
| `onLoadMore` | `() => void` | 否 |  |
| `hasMoreLater` | `WechatChatMessageListProps['hasMoreLater']` | 否 |  |
| `loadingMoreLater` | `WechatChatMessageListProps['loadingMoreLater']` | 否 |  |
| `onLoadMoreLater` | `() => void` | 否 |  |
| `emptyText` | `string` | 否 |  |
| `selfName` | `string` | 否 |  |
| `onOpenTrace` | `WechatChatMessageListProps['onOpenTrace']` | 否 |  |
| `onRetry` | `WechatChatMessageListProps['onRetry']` | 否 |  |
| `class` | `string` | 否 |  |
