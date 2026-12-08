# Badge

- 分类：通用基础
- 源码：`src/components/Badge.tsx`

```ts
import { Badge } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `count` | `number \| string` | 否 | 显示的数量, 0 则隐藏 |
| `max` | `number` | 否 | 最大显示数量, 超过显示 max+ |
| `dot` | `boolean` | 否 | 仅显示红点 (忽略 count) |
| `color` | `string` | 否 | 徽标颜色 CSS 值 (可选) |
| `variant` | `'default' \| 'glowing' \| 'amber' \| 'brand'` | 否 | 视觉变体: 'default' \| 'glowing' \| 'amber' \| 'brand' |
| `pulse` | `boolean` | 否 | 是否开启脉冲动画 |
| `status` | `'success' \| 'error' \| 'default' \| 'processing' \| 'warning'` | 否 | 状态点模式 (此模式下不作为包裹器，变成带文字的行内圆点) |
| `text` | `string \| JSX.Element` | 否 | 状态模式的尾随文本 |
| `class` | `string` | 否 | 自定义类名 |
