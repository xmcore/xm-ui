# MediaCard

- 分类：其他组件
- 源码：`src/components/MediaCard/types.ts`

```ts
import { MediaCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `movie` | `MediaCardData` | 否 |  |
| `item` | `MediaCardData` | 否 |  |
| `width` | `number \| string` | 否 |  |
| `height` | `number \| string` | 否 |  |
| `showRating` | `boolean` | 否 |  |
| `showBadge` | `boolean` | 否 |  |
| `showMeta` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `onClick` | `(data: MediaCardData) => void` | 否 |  |
| `onDblClick` | `(data: MediaCardData) => void` | 否 |  |
| `onHover` | `(data: MediaCardData \| null) => void` | 否 |  |
