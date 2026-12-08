# BenchmarkComparePanel

- 分类：其他组件
- 源码：`src/components/benchmark/BenchmarkComparePanel.tsx`

```ts
import { BenchmarkComparePanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 面板标题 |
| `subtitle` | `string` | 否 | 副标题说明（如测试环境口径） |
| `badgeText` | `string` | 否 | 顶部微标 |
| `spotlights` | `MetricSpotlightCardProps[]` | 是 | 顶部核心指标聚光灯列表 |
| `rows` | `BenchmarkDatasetRow[]` | 是 | 基准数据集行 |
