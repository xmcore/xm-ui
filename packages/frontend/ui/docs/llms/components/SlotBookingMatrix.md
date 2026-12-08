# SlotBookingMatrix

- 分类：其他组件
- 源码：`src/components/SlotBookingMatrix.tsx`

```ts
import { SlotBookingMatrix } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `periods` | `BookingPeriodItem[]` | 是 |  |
| `selectedPeriodId` | `string` | 否 |  |
| `selectedQueueNo` | `number` | 否 |  |
| `onSelectSlot` | `(periodId: string, queueNo: number) => void` | 否 |  |
| `onPeriodAction` | `(period: BookingPeriodItem) => void` | 否 |  |
| `actionText` | `string` | 否 |  |
| `emptyText` | `string` | 否 |  |
| `class` | `string` | 否 |  |
