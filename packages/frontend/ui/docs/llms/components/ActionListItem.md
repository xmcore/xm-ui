# ActionListItem

- 分类：其他组件
- 源码：`src/components/ActionListItem.tsx`

```ts
import { ActionListItem } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `icon` | `string` | 是 | Unocss Carbon 类名，如 i-carbon-enterprise |
| `title` | `string` | 是 |  |
| `description` | `string` | 否 |  |
| `trailIconClass` | `string` | 否 | 右侧图标本体类名，默认 i-carbon-chevron-right；外链可传 i-carbon-launch |
| `onClick` | `(e: MouseEvent) => void` | 否 |  |
| `class` | `string` | 否 |  |
| `children` | `JSX.Element` | 否 | 子节点：扩展尾部区域（在 trail 左侧） |
