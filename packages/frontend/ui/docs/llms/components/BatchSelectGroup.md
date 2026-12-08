# BatchSelectGroup

- 分类：其他组件
- 源码：`src/components/BatchSelectGroup.tsx`

```ts
import { BatchSelectGroup } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `totalCount` | `number` | 是 |  |
| `selectedCount` | `number` | 是 |  |
| `onSelectAll` | `() => void` | 是 |  |
| `onInvertSelection` | `() => void` | 是 |  |
| `onClearSelection` | `() => void` | 否 |  |
| `showCount` | `boolean` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `variant` | `'button' \| 'icon'` | 否 |  |
| `tableAlign` | `boolean` | 否 | 与表格第一列 48px 选择列像素级垂直对齐模式 (抵消 ProDataView 内边距，使 Checkbox 精确落在 x=24px 中心轴) |
| `selectAllTitle` | `string` | 否 | 全选按钮悬浮说明。跨分页时由调用方写明范围。 |
| `invertTitle` | `string` | 否 | 反选按钮悬浮说明 |
