# StatusIcon

- 分类：通用基础
- 源码：`src/components/StatusIcon.tsx`

```ts
import { StatusIcon } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `status` | `'active' \| 'inactive'` | 是 | 状态：激活/成功(打勾) 或 未激活/失败(打叉) |
| `theme` | `'brand' \| 'amber' \| 'emerald' \| 'slate' \| 'danger'` | 否 | 主题色 |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 | 尺寸 |
| `class` | `string` | 否 | 自定义外层 Class |
| `iconClass` | `string` | 否 | 自定义 Icon Class 替换默认的 check/close |
