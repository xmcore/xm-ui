# PricingCard

- 分类：商业高阶
- 源码：`src/components/PricingCard.tsx`

```ts
import { PricingCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `data` | `PricingPlanData` | 是 |  |
| `onSubscribe` | `(id: string) => void` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `isFirst` | `boolean` | 否 |  |
| `isLast` | `boolean` | 否 |  |
| `theme` | `'light' \| 'dark' \| 'auto'` | 否 |  |
| `isExpanded` | `boolean` | 否 |  |
| `defaultExpanded` | `boolean` | 否 |  |
| `onToggleExpand` | `() => void` | 否 |  |
| `activeFeatureKey` | `string \| null` | 否 |  |
| `onHoverFeature` | `(key: string \| null) => void` | 否 |  |
