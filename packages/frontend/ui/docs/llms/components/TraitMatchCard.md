# TraitMatchCard

- 分类：其他组件
- 源码：`src/components/TraitMatchCard.tsx`

```ts
import { TraitMatchCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `primary` | `TraitMatchSubject \| null` | 是 | 左侧主方（如母方/主选对象） |
| `secondary` | `TraitMatchSubject \| null` | 是 | 右侧配对方（如客方/待选对象） |
| `title` | `string` | 否 | 配对推演标题 |
| `compatibilityScore` | `number` | 否 | 综合契合度/推荐分 (0-100) |
| `compatibilityLabel` | `string` | 否 | 契合度状态文案 |
| `probabilities` | `TraitProbabilityItem[]` | 否 | 特征概率推演分布 |
| `advisoryText` | `string` | 否 | 风险或合规提示条 |
| `advisoryLevel` | `'info' \| 'success' \| 'warning'` | 否 | 风险等级 |
| `emptySecondaryText` | `string` | 否 | 右侧未选中时的空态提示 |
| `onChangeSecondary` | `() => void` | 否 | 切换/重选配对对象回调 |
| `onConfirmMatch` | `() => void` | 否 | 确认配对方案回调 |
| `confirmText` | `string` | 否 |  |
| `confirmLoading` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
