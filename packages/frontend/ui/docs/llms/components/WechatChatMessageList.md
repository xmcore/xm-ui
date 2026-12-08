# WechatChatMessageList

- 分类：其他组件
- 源码：`src/components/WechatChatMessageList/types.ts`

```ts
import { WechatChatMessageList } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `messages` | `(() => WechatChatMessageItem[]) \| WechatChatMessageItem[]` | 是 |  |
| `loading` | `(() => boolean) \| boolean` | 否 |  |
| `hasMore` | `(() => boolean) \| boolean` | 否 | 顶部更早历史是否还有更多 |
| `loadingMore` | `(() => boolean) \| boolean` | 否 | 顶部更早历史加载中状态 |
| `onLoadMore` | `() => void` | 否 | 顶部加载更早历史回调 |
| `hasMoreLater` | `(() => boolean) \| boolean` | 否 | 底部后续更新消息是否还有更多 |
| `loadingMoreLater` | `(() => boolean) \| boolean` | 否 | 底部后续更新消息加载中状态 |
| `onLoadMoreLater` | `() => void` | 否 | 底部加载后续更新消息回调 |
| `emptyText` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `onImageClick` | `(url: string) => void` | 否 |  |
| `onFileClick` | `(file: { name: string; url?: string }) => void` | 否 |  |
| `compact` | `boolean` | 否 |  |
| `selfName` | `string` | 否 |  |
| `targetId` | `string \| number` | 否 | 目标聚焦消息 ID，自动滚动定位 |
| `sessionId` | `string \| number` | 否 | 会话标识（切换会话时自动重置滚动条到底部最新消息） |
| `showHistoryHint` | `boolean` | 否 | 短对话（练习、预览）关掉顶部「更早历史」提示。默认展示。 |
| `onOpenTrace` | `(message: WechatChatMessageItem) => void` | 否 | 气泡溯源入口（统一透传，单条消息的 onOpenTrace 优先） |
| `onRetry` | `(message: WechatChatMessageItem) => void` | 否 | 气泡失败重试（统一透传，单条消息的 onRetry 优先） |
| `selectable` | `boolean` | 否 | 多选模式开关 |
| `selectedIds` | `(string \| number)[]` | 否 | 已选消息 ID 列表 |
| `onToggleSelect` | `(message: WechatChatMessageItem) => void` | 否 | 多选切换回调 |
| `onContextAction` | `( action: 'copy' \| 'quote' \| 'forward' \| 'favorite' \| 'recall' \| 'delete' \| 'transcribe' \| 'translate' \| 'multiSelect', message: WechatChatMessageItem, ) => void` | 否 | 气泡快捷操作回调（复制/引用/转发/收藏/撤回/删除/转文字/翻译/多选） |
