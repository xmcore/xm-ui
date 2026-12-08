# CommentSection

- 分类：其他组件
- 源码：`src/components/CommentSection/types.ts`

```ts
import { CommentSection } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `productName` | `string` | 否 |  |
| `siteKey` | `string` | 否 |  |
| `targetId` | `string` | 是 |  |
| `targetTitle` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `hideTitle` | `boolean` | 否 | 是否隐藏标题栏（当作为 Dialog/Drawer 的内容时，可将标题提升至弹窗头部） |
| `allowRating` | `boolean` | 否 |  |
| `allowReplies` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `pageSize` | `number` | 否 |  |
| `onCommentSubmitted` | `() => void` | 否 |  |
| `endorsementTags` | `EndorsementTag[]` | 否 | 亮点标签候选库，不传则回退通用软件默认兜底标签 |
| `endorsementTitle` | `string` | 否 | 点赞卡片标题，如「为该作品点赞」 |
| `endorsementQuestion` | `string` | 否 | 亮点提问标题，如「你觉得这个作品最打动你的是什么？」 |
