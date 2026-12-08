# TreeView

- 分类：数据展示
- 源码：`src/components/TreeView.tsx`

```ts
import { TreeView } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `nodes` | `TreeNode[]` | 是 | 树节点数据 |
| `selectedKey` | `string` | 否 | 当前选中的 key |
| `onSelect` | `(key: string, node: TreeNode) => void` | 否 | 节点点击回调 |
| `onExpand` | `(key: string, expanded: boolean) => void` | 否 | 展开/折叠回调 |
| `class` | `string` | 否 | 容器扩展类名 |
| `indent` | `number` | 否 | 单层缩进标准像素 |
| `onlySelectLeaf` | `boolean` | 否 | 是否只允许选择叶子节点（非叶子节点点击行时会自动折叠/展开，不触发选中） |
| `onNodeDragOver` | `(node: TreeNode, e: DragEvent) => void` | 否 | 当拖拽文件悬停于该节点之上时触发 |
| `onNodeDragLeave` | `(node: TreeNode, e: DragEvent) => void` | 否 | 当拖拽文件离开该节点区域时触发 |
| `onNodeDrop` | `(node: TreeNode, e: DragEvent) => void` | 否 | 当拖拽文件释放在该节点区域时进行引流 |
| `centered` | `boolean` | 否 | 是否开启顶级项居中对称排版 |
| `actionRender` | `(node: TreeNode) => JSX.Element` | 否 | 右侧动态附加操作群组插槽 |
