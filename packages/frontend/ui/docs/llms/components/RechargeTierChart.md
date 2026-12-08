# RechargeTierChart

- 分类：其他组件
- 源码：`src/components/rechargeTierChartTypes.ts`

```ts
import { RechargeTierChart } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `badgeText` | `string` | 否 |  |
| `colorTheme` | `'brand' \| 'amber'` | 否 |  |
| `tiers` | `RechargeTierItem[]` | 否 |  |
| `onChange` | `(tiers: RechargeTierItem[]) => void` | 否 |  |
| `unit` | `string` | 否 |  |
| `readonly` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `onAddTier` | `() => void` | 否 |  |
| `onResetDefault` | `() => void` | 否 |  |
| `resetText` | `string` | 否 |  |
| `resetTitle` | `string` | 否 |  |
| `resetDesc` | `string` | 否 |  |
| `extraHeader` | `JSX.Element` | 否 |  |
| `enabled` | `boolean` | 否 |  |
| `disabledNotice` | `string` | 否 |  |
