# KeyBadge

- 分类：通用基础
- 源码：`src/components/KeyBadge/index.tsx`

```ts
import { KeyBadge } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `keyName` | `string` | 是 | 显示的键名，如 'Ctrl', 'Alt', 'Shift', 'S', 'P', 'Enter' |
| `hint` | `string` | 否 | 可选的副标题或助记提示 |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 | 尺寸预设，默认 sm |
| `variant` | `'default' \| 'primary' \| 'brand'` | 否 | 视觉变体 |
| `class` | `string` | 否 | 自定义类名 |
| `onClick` | `() => void` | 否 | 点击回调 |
