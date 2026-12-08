# MomentsFeed

- 分类：其他组件
- 源码：`src/components/MomentsFeed.tsx`

```ts
import { MomentsFeed } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `posts` | `MomentPostItem[]` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `onToggleLike` | `(postId: string) => void` | 否 |  |
| `onComment` | `(postId: string, content: string, replyToUserId?: string) => void` | 否 |  |
| `onDeletePost` | `(postId: string) => void` | 否 |  |
| `onPublishClick` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
