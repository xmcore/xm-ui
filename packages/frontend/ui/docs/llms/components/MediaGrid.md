# MediaGrid

- 分类：数据展示
- 源码：`src/components/MediaGrid/types.ts`

```ts
import { MediaGrid } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `MediaCardData[]` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `skeletonCount` | `number` | 否 |  |
| `gap` | `number \| string` | 否 |  |
| `columns` | `number` | 否 |  |
| `minItemWidth` | `number` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `renderItem` | `(item: MediaCardData, index: number) => JSX.Element` | 否 |  |
| `onItemClick` | `(item: MediaCardData) => void` | 否 |  |
| `onItemHover` | `(item: MediaCardData \| null) => void` | 否 |  |
