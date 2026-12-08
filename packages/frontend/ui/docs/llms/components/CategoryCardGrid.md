# CategoryCardGrid

- 分类：其他组件
- 源码：`src/components/CategoryCardGrid.tsx`

```ts
import { CategoryCardGrid } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `category` | `XmHubCategory` | 是 |  |
| `items` | `() => XmHubItem[]` | 是 |  |
| `title` | `string` | 是 |  |
| `storageKeyPrefix` | `string` | 否 |  |
| `draggable` | `boolean` | 否 |  |
| `onItemClick` | `(item: XmHubItem, e: MouseEvent) => void` | 否 |  |
| `showPath` | `boolean` | 否 |  |
| `viewMode` | `XmHubViewMode` | 否 |  |
