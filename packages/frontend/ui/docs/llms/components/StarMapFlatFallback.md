# StarMapFlatFallback

- 分类：其他组件
- 源码：`src/components/fx/RemoteStarMap/StarMapFlatFallback.tsx`

```ts
import { StarMapFlatFallback } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `nodes` | `StarMapPresenceNode[]` | 是 |  |
| `nerve` | `NerveLinkSpec \| null` | 否 |  |
| `brandColor` | `string` | 否 |  |
| `backdrop` | `'muted' \| 'transparent'` | 否 | muted=独立区块底色；transparent=叠在其它 Canvas 背景上 |
| `class` | `string` | 否 |  |
| `onNodeClick` | `(id: string) => void` | 否 |  |
