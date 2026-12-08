# FlowCanvas

- 分类：其他组件
- 源码：`src/components/FlowCanvas.tsx`

```ts
import { FlowCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `links` | `FlowLink[]` | 是 | 连线集合 |
| `draftLink` | `{ from: FlowAnchor; to: FlowAnchor } \| null` | 否 | 正在拖拽创建/重连的临时草稿连线 |
| `onLinkClick` | `(link: FlowLink, e: MouseEvent) => void` | 否 | 点击连线回调 |
| `onLinkEndpointMouseDown` | `(link: FlowLink, end: 'from' \| 'to', e: MouseEvent) => void` | 否 | 从连线端点按下拖拽重连回调 |
| `height` | `number \| string` | 否 | 舞台高度（px），默认撑满父容器 |
| `linkWidth` | `number` | 否 | 连线宽度（px），默认 2 |
| `animated` | `boolean` | 否 | 是否播放流动动画，默认 true |
| `emptySlot` | `JSX.Element` | 否 | 空态时展示的插槽 |
| `class` | `string` | 否 |  |
