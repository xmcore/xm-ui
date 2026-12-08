# FilterModeDeck

- 分类：其他组件
- 源码：`src/components/DualFilterModeToggle/FilterModeDeck.tsx`

```ts
import { FilterModeDeck } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `side` | `'left' \| 'right'` | 是 |  |
| `active` | `boolean` | 是 |  |
| `label` | `JSX.Element` | 是 |  |
| `ariaLabel` | `string` | 是 |  |
| `id` | `string` | 否 | 供 CrossRefChip 等说明锚点连线定位 |
| `crossRefSlab` | `'left' \| 'right'` | 否 | 斜切舱位：CrossRefChip 按平行四边形描边与落点 |
| `hint` | `string` | 否 |  |
| `suffix` | `JSX.Element` | 否 |  |
| `warn` | `boolean` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `onSelect` | `() => void` | 是 |  |
| `onSwap` | `() => void` | 是 |  |
