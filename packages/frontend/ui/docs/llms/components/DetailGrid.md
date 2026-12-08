# DetailGrid

- 分类：其他组件
- 源码：`src/components/DetailGrid.tsx`

```ts
import { DetailGrid } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `columns` | `1 \| 2 \| 3 \| 4` | 否 | 网格列数，默认 2（手机端自动自适应单列） |
| `gap` | `'sm' \| 'md' \| 'lg'` | 否 | 间距大小，默认 'md' |
| `variant` | `'card' \| 'bordered' \| 'ghost'` | 否 | 外观形态，'card' 浅灰底卡片，'bordered' 纯边框，'ghost' 无底板 |
| `items` | `DetailItemConfig[]` | 否 | 声明式数据项列表（与 children 插槽二选一或共存） |
| `children` | `JSX.Element` | 否 | 自定义子项插槽 |
| `class` | `string` | 否 |  |
