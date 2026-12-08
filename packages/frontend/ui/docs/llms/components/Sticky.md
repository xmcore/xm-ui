# Sticky

- 分类：其他组件
- 源码：`src/components/StickyTop.tsx`

```ts
import { Sticky } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `edge` | `StickyEdge` | 否 | 吸附边，默认 top |
| `offset` | `string` | 否 | 距滚动视口吸附边的偏移；顶边默认 titlebar，底边默认 0 |
| `top` | `string` | 否 |  |
| `zIndex` | `string \| number` | 否 | 层叠顺序，默认 20 |
| `effect` | `StickyEffect` | 否 | 吸边视觉，默认 glass |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
