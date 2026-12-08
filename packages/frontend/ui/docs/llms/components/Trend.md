# Trend

- 分类：其他组件
- 源码：`src/components/Trend.tsx`

```ts
import { Trend } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `type` | `'up' \| 'down'` | 是 |  |
| `value` | `number \| string \| JSX.Element` | 是 |  |
| `suffix` | `string` | 否 |  |
| `variant` | `'brand' \| 'semantic'` | 否 | brand: 正向趋势跟随产品主题色 var(--brand)（默认）；semantic: 传统绿涨红跌 |
