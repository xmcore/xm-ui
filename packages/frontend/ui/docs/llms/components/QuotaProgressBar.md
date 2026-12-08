# QuotaProgressBar

- 分类：其他组件
- 源码：`src/components/QuotaProgressBar.tsx`

```ts
import { QuotaProgressBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 是 | 指标名称 |
| `used` | `number` | 是 | 已使用值 |
| `total` | `number` | 是 | 上限总额 |
| `unit` | `string` | 否 | 单位（如：分钟、台、MB） |
| `hint` | `string` | 否 | 辅助说明 |
| `extra` | `JSX.Element` | 否 | 右侧操作区 |
| `class` | `string` | 否 | 额外样式类 |
