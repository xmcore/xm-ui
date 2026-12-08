# DragSortHandle

- 分类：数据展示
- 源码：`src/components/DragSort/DragSortHandle.tsx`

```ts
import { DragSortHandle } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `id` | `string` | 是 | 当前项的唯一 ID |
| `currentPosition` | `number` | 是 | 当前项在列表中的序号（1-based，如第 1 个则为 1） |
| `totalItems` | `number` | 是 | 列表中总项数 |
| `handleProps` | `DragHandleProps` | 否 | 从 useDragSort 获得的 getHandleProps 注入 |
| `onMoveToPosition` | `(id: string, targetPosition: number) => void` | 否 | 位序编程式调整方法集合 |
| `onMoveToTop` | `(id: string) => void` | 否 |  |
| `onMoveToBottom` | `(id: string) => void` | 否 |  |
| `onMoveUp` | `(id: string) => void` | 否 |  |
| `onMoveDown` | `(id: string) => void` | 否 |  |
| `icon` | `string` | 否 | 自定义手柄图标，默认使用 'i-carbon-draggable' |
| `class` | `string` | 否 | 外部样式类名 |
| `disabled` | `boolean` | 否 | 是否禁用调整 |
