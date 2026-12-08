# MomentsFeedCard

- 分类：其他组件
- 源码：`src/components/MomentsFeedCard.tsx`

```ts
import { MomentsFeedCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `feed` | `MomentsFeedData` | 是 |  |
| `class` | `string` | 否 |  |
| `currentWxid` | `string` | 否 |  |
| `onLike` | `(feed: MomentsFeedData) => void` | 否 |  |
| `onCoverLike` | `(feed: MomentsFeedData) => void` | 否 |  |
| `onComment` | `(feed: MomentsFeedData) => void` | 否 |  |
| `onCopyText` | `(text: string) => void` | 否 |  |
| `onPlayFinder` | `(finder: FinderFeedData) => void` | 否 |  |
