# MilestoneFundProgress

- 分类：其他组件
- 源码：`src/components/MilestoneFundProgress.tsx`

```ts
import { MilestoneFundProgress } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 |  |
| `subtitle` | `string` | 否 |  |
| `totalAmountText` | `string` | 是 |  |
| `paidAmountText` | `string` | 是 |  |
| `progressPercent` | `number` | 是 |  |
| `stages` | `FundStageItem[]` | 是 |  |
| `onStageAction` | `(stage: FundStageItem) => void` | 否 |  |
| `class` | `string` | 否 |  |
