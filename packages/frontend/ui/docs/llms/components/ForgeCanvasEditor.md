# ForgeCanvasEditor

- 分类：其他组件
- 源码：`src/components/ForgeSuite/ForgeCanvasEditor.tsx`

```ts
import { ForgeCanvasEditor } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `pageTitle` | `string` | 否 | 页面标题 |
| `nodes` | `ForgeCanvasNode[]` | 是 | 当前画布节点列表 |
| `selectedId` | `string \| null` | 否 | 当前选中节点 ID |
| `onSelect` | `(id: string) => void` | 否 | 选中节点回调 |
| `onChange` | `(nodes: ForgeCanvasNode[]) => void` | 否 | 节点列表变更回调 |
| `renderNode` | `(node: ForgeCanvasNode, selected: boolean) => JSX.Element` | 否 | 自定义节点渲染器（可选） |
| `emptyAction` | `JSX.Element` | 否 | 空态快捷动作插槽 |
| `class` | `string` | 否 |  |
