# Card

- 分类：通用基础
- 源码：`src/components/Card.tsx`

```ts
import { Card } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string \| JSX.Element` | 否 |  |
| `description` | `string \| JSX.Element` | 否 |  |
| `extra` | `JSX.Element` | 否 |  |
| `footer` | `JSX.Element` | 否 |  |
| `noPadding` | `boolean` | 否 |  |
| `compact` | `boolean` | 否 | 紧凑内边距（控制台/数据看板推荐）。默认非 compact 时 body 已比早期 p-6 略收紧。 |
| `hoverable` | `boolean` | 否 |  |
| `bordered` | `boolean` | 否 |  |
| `variant` | `'default' \| 'premium' \| 'ultra' \| 'glass'` | 否 |  |
| `headerIcon` | `string` | 否 |  |
| `headerIconColor` | `string` | 否 |  |
| `clipContent` | `boolean` | 否 | 为 false 时根节点不裁切子元素（`overflow: visible`），避免表单项内下拉层被卡片圆角容器裁切。 默认 true 保持原有视觉裁切。 |
