# XMPerspectiveStack

- 分类：其他组件
- 源码：`src/components/XMPerspectiveStack.tsx`

```ts
import { XMPerspectiveStack } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `T[]` | 是 |  |
| `children` | `(item: T, index: number) => JSX.Element` | 是 | 渲染每个层叠卡片的具名插槽 |
| `class` | `string` | 否 |  |
