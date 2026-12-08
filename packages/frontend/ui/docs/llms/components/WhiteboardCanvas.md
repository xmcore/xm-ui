# WhiteboardCanvas

- 分类：其他组件
- 源码：`src/components/Whiteboard/WhiteboardCanvas.tsx`

```ts
import { WhiteboardCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `tool` | `WhiteboardTool` | 是 |  |
| `strokeColor` | `string` | 是 |  |
| `fillColor` | `string` | 是 |  |
| `fillStyle` | `FillStyle` | 是 |  |
| `strokeWidth` | `number` | 是 |  |
| `roughness` | `number` | 是 |  |
| `elements` | `WhiteboardElement[]` | 是 |  |
| `onChangeElements` | `(els: WhiteboardElement[]) => void` | 是 |  |
| `viewport` | `WhiteboardViewport` | 是 |  |
| `onViewportChange` | `(vp: WhiteboardViewport) => void` | 是 |  |
| `class` | `string` | 否 |  |
