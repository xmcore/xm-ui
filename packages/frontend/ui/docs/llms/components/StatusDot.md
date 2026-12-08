# StatusDot

- 分类：其他组件
- 源码：`src/components/StatusDot.tsx`

```ts
import { StatusDot } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `state` | `'success' \| 'processing' \| 'warning' \| 'error' \| 'offline' \| 'brand'` | 是 | 状态类型：'success' (绿色监控中/在线), 'processing' (蓝色处理中), 'warning' (橙色警告), 'error' (红色错误/阻断), 'offline' (灰色空闲/离线), 'brand' (产品品牌主题色) |
| `pulse` | `boolean` | 否 | 是否开启双层呼吸脉冲扩散动画，默认 success 和 processing 状态下自动开启 |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 | 状态点尺寸，默认 sm (8px) |
| `class` | `string` | 否 | 自定义 class |
| `title` | `string` | 否 | 自定义标题/悬浮提示 |
