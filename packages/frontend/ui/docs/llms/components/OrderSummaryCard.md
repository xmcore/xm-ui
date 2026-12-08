# OrderSummaryCard

- 分类：其他组件
- 源码：`src/components/OrderSummaryCard.tsx`

```ts
import { OrderSummaryCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `orderNo` | `string` | 是 |  |
| `createdAtText` | `string` | 是 |  |
| `statusLabel` | `string` | 是 |  |
| `statusType` | `'brand' \| 'neutral' \| 'success' \| 'warning' \| 'danger'` | 否 |  |
| `title` | `string` | 是 |  |
| `subtitle` | `string` | 否 |  |
| `quantity` | `number` | 是 |  |
| `totalCents` | `number` | 是 |  |
| `receiverText` | `string` | 否 |  |
| `footer` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
