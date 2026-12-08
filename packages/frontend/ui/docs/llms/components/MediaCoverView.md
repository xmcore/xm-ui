# MediaCoverView

- 分类：其他组件
- 源码：`src/components/MediaCoverView/index.tsx`

```ts
import { MediaCoverView } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `T[]` | 是 |  |
| `activeId` | `string` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `defaultLayout` | `'grid' \| 'list'` | 否 |  |
| `layout` | `'grid' \| 'list'` | 否 |  |
| `onLayoutChange` | `(layout: 'grid' \| 'list') => void` | 否 |  |
| `onItemClick` | `(item: T) => void` | 否 |  |
| `onItemDblClick` | `(item: T) => void` | 否 |  |
| `renderListView` | `(items: T[]) => JSX.Element` | 否 |  |
| `renderItemActions` | `(item: T, children: JSX.Element) => JSX.Element` | 否 |  |
| `toolbarExtra` | `JSX.Element` | 否 |  |
| `emptyText` | `string` | 否 |  |
| `isMobile` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
