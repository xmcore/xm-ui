# TinderSwipe

- 分类：其他组件
- 源码：`src/components/TinderSwipe.tsx`

```ts
import { TinderSwipe } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `cards` | `TinderCard[]` | 是 |  |
| `onSwipe` | `(direction: 'left' \| 'right', card: TinderCard) => void` | 否 |  |
| `onEmpty` | `() => void` | 否 |  |
| `loop` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
