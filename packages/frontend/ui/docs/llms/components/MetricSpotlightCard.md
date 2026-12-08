# MetricSpotlightCard

- 分类：其他组件
- 源码：`src/components/benchmark/MetricSpotlightCard.tsx`

```ts
import { MetricSpotlightCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `label` | `string` | 是 | 顶部微标说明 |
| `value` | `string` | 是 | 核心大号数值 |
| `unit` | `string` | 否 | 数值后缀（如 ms / x / %） |
| `badge` | `string` | 否 | 品牌高亮对比徽章（如 ↑ 53x / ↓ 73%） |
| `caption` | `string` | 否 | 底部辅助说明 |
| `icon` | `string` | 否 | UnoCSS 图标类名（如 i-carbon-flash） |
