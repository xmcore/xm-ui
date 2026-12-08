# FlowTopology

- 分类：其他组件
- 源码：`src/components/FlowTopology.tsx`

```ts
import { FlowTopology } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `nodes` | `TopologyNode[]` | 否 |  |
| `edges` | `TopologyEdge[]` | 否 |  |
| `height` | `number` | 否 |  |
| `class` | `string` | 否 |  |
| `interactive` | `boolean` | 否 | 是否允许拖拽节点与拖拉连线（默认 true） |
| `renderNode` | `(node: TopologyNode) => JSX.Element` | 否 | 自定义节点内容插槽 |
| `onNodesChange` | `(nodes: TopologyNode[]) => void` | 否 |  |
| `onEdgesChange` | `(edges: TopologyEdge[]) => void` | 否 |  |
