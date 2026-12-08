# BenchmarkBarItem

- 分类：其他组件
- 源码：`src/components/benchmark/BenchmarkBarItem.tsx`

```ts
import { BenchmarkBarItem } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 | 对比项标题（如 target: packages/frontend/ui/src） |
| `dimension` | `string` | 是 | 维度标签（如 编译耗时 / 产物体积） |
| `beforeValue` | `number` | 是 | 优化前数值（用于计算比例） |
| `afterValue` | `number` | 是 | 优化后数值 |
| `beforeLabel` | `string` | 是 | 优化前展示文本（如 49,277 ms） |
| `afterLabel` | `string` | 是 | 优化后展示文本（如 920 ms） |
| `deltaBadge` | `string` | 否 | 提升徽章文案（如 ↑ 53x / ↓ 73%） |
