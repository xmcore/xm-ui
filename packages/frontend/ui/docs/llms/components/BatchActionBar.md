# BatchActionBar

- 分类：其他组件
- 源码：`src/components/BatchActionBar.tsx`

```ts
import { BatchActionBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `totalCount` | `number` | 是 | 列表总数量 |
| `selectedCount` | `number` | 是 | 当前已选择数量 |
| `onSelectAll` | `() => void` | 是 | 全选回调 |
| `onInvertSelection` | `() => void` | 是 | 反向选择回调 |
| `onClearSelection` | `() => void` | 否 | 清空选择回调 |
| `actions` | `JSX.Element` | 否 | 批量操作区域插槽（如批量删除、批量重新解析按钮等） |
| `children` | `JSX.Element` | 否 | 子元素（可作为替代 actions 的内容） |
| `selectedPrefix` | `string` | 否 | 提示文案前缀（默认: "已选"） |
| `mode` | `'icon' \| 'text' \| 'both'` | 否 | 按钮形态模式：'icon' (纯图标按钮，推荐) \| 'text' (文本文字按钮) \| 'both' (图标加字) |
| `disabled` | `boolean` | 否 | 是否禁用操作 |
| `class` | `string` | 否 | 容器额外样式类名 |
| `variant` | `'default' \| 'card' \| 'ghost'` | 否 | 视觉外观变体：'default' (微灰底轻量卡片) \| 'card' (纯白微阴影卡片) \| 'ghost' (无背景极简) |
