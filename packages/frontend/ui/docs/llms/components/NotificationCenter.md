# NotificationCenter

- 分类：反馈交互
- 源码：`src/components/Notification/types.ts`

```ts
import { NotificationCenter } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `messages` | `NotificationItem[]` | 是 | 消息列表 |
| `activeCategory` | `string` | 否 | 当前激活的分类 tab |
| `loading` | `boolean` | 否 | 加载中状态 |
| `onCategoryChange` | `(category: string) => void` | 否 | 切换分类 tab 回调 |
| `onItemClick` | `(item: NotificationItem) => void` | 否 | 点击单条消息 |
| `onMarkRead` | `(id: string) => void` | 否 | 标记单条已读 |
| `onMarkAllRead` | `() => void` | 否 | 标记全部已读 |
| `onArchiveAll` | `() => void` | 否 | 清除/归档全部 |
| `onArchive` | `(id: string) => void` | 否 | 清除单条 |
| `maxHeight` | `string` | 否 | 面板最大高度样式 |
| `showHeader` | `boolean` | 否 | 是否展示头部（全部已读、清空等操作栏） |
| `emptyText` | `string` | 否 | 自定义空状态文案 |
