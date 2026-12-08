# VideoCardDetachSlot

- 分类：其他组件
- 源码：`src/components/VideoCard/VideoCardDetachSlot.tsx`

```ts
import { VideoCardDetachSlot } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `appearance` | `() => Omit<VinylDetachPayload, 'actions'>` | 是 |  |
| `enabled` | `boolean` | 否 |  |
| `onClick` | `() => void` | 否 |  |
| `onDblClick` | `() => void` | 否 |  |
| `recallOnItemChange` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
