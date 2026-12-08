# WechatSessionList

- 分类：其他组件
- 源码：`src/components/WechatSessionList/types.ts`

```ts
import { WechatSessionList } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `sessions` | `(() => WechatSessionItem[]) \| WechatSessionItem[]` | 是 |  |
| `activeId` | `string \| null \| (() => string \| null)` | 否 |  |
| `loading` | `boolean \| (() => boolean)` | 否 |  |
| `emptyText` | `string` | 否 |  |
| `emptySubtitle` | `string` | 否 |  |
| `class` | `string` | 否 |  |
| `onSelect` | `(item: WechatSessionItem) => void` | 否 | 行点击 |
| `resolveAvatar` | `(item: WechatSessionItem) => string \| undefined` | 否 | 头像失败/缺省时的 URL 工厂 |
| `header` | `any` | 否 | 顶部工具条插槽（搜索/刷新等由业务挂载） |
| `footer` | `any` | 否 | 底部工具条插槽 |
| `hasMore` | `boolean \| (() => boolean)` | 否 | 触底加载更多 |
| `loadingMore` | `boolean \| (() => boolean)` | 否 |  |
| `onLoadMore` | `() => void` | 否 |  |
| `pinnedFoldThreshold` | `number` | 否 | 折叠态下置顶区最多展示条数（对齐微信：超出收入「折叠置顶聊天」） 默认 3；传 0 表示有置顶就折叠到仅显示折叠条 |
| `pinnedFoldStorageKey` | `string` | 否 | localStorage 键，记住折叠展开态；空则不持久化 |
