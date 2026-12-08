# TreeRow

- 分类：其他组件
- 源码：`src/components/TreeRow.tsx`

```ts
import { TreeRow } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `nodeKey` | `string` | 是 |  |
| `label` | `string` | 是 |  |
| `depth` | `number` | 是 |  |
| `indent` | `number` | 否 |  |
| `hasChildren` | `boolean` | 是 |  |
| `expanded` | `boolean` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `selected` | `boolean` | 是 |  |
| `disabled` | `boolean` | 否 |  |
| `centered` | `boolean` | 否 |  |
| `icon` | `string \| JSX.Element` | 否 |  |
| `iconColor` | `string` | 否 |  |
| `badge` | `number \| string \| JSX.Element` | 否 |  |
| `actionSlot` | `JSX.Element` | 否 |  |
| `hasActionSlot` | `boolean` | 否 |  |
| `onClick` | `(e: MouseEvent) => void` | 否 |  |
| `onDblClick` | `(e: MouseEvent) => void` | 否 |  |
| `onToggleExpand` | `(e: MouseEvent) => void` | 否 |  |
| `onDragOver` | `(e: DragEvent) => void` | 否 |  |
| `onDragLeave` | `(e: DragEvent) => void` | 否 |  |
| `onDrop` | `(e: DragEvent) => void` | 否 |  |
