# TierEditModal

- 分类：其他组件
- 源码：`src/components/TierEditModal.tsx`

```ts
import { TierEditModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `tierIndex` | `number` | 是 |  |
| `initialAmount` | `number` | 是 |  |
| `initialBonus` | `number` | 是 |  |
| `totalTiersCount` | `number` | 是 |  |
| `unit` | `string` | 否 |  |
| `onSave` | `(index: number, minAmount: number, bonus: number) => void` | 是 |  |
| `onDelete` | `(index: number) => void` | 是 |  |
