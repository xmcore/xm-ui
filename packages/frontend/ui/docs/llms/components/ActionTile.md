# ActionTile

- 分类：其他组件
- 源码：`src/components/SettingCard/ActionTile.tsx`

```ts
import { ActionTile } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `icon` | `string` | 否 | UnoCSS 图标类名，如 i-carbon-renew |
| `iconNode` | `JSX.Element` | 否 | 自定义图标节点（Logo SVG / 图片）。与 icon 二选一，优先 iconNode |
| `title` | `string \| JSX.Element` | 是 |  |
| `description` | `string \| JSX.Element` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `onClick` | `() => void \| Promise<void>` | 否 |  |
| `trailing` | `JSX.Element` | 否 | 标题行右侧插槽（开关、箭头等）。点击该区域不会触发卡片 onClick |
| `confirmTitle` | `string \| JSX.Element` | 否 |  |
| `confirmDescription` | `string \| JSX.Element` | 否 |  |
| `confirmOkText` | `string` | 否 |  |
| `confirmOkVariant` | `'primary' \| 'danger' \| 'warning'` | 否 |  |
| `confirmPlacement` | `'auto' \| 'top' \| 'bottom' \| 'left' \| 'right'` | 否 |  |
| `class` | `string` | 否 |  |
