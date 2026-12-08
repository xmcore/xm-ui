# Anchor

- 分类：导航布局
- 源码：`src/components/Anchor.tsx`

```ts
import { Anchor } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `AnchorLinkItem[]` | 是 |  |
| `target` | `() => HTMLElement \| Window` | 否 | 滚动的容器，默认为 window |
| `offsetTop` | `number` | 否 | 滚动偏移量，默认 0 |
| `bounds` | `number` | 否 | 边界阈值，默认 5 |
| `class` | `string` | 否 |  |
