# WhiteboardToolbar

- 分类：其他组件
- 源码：`src/components/Whiteboard/WhiteboardToolbar.tsx`

```ts
import { WhiteboardToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `currentTool` | `WhiteboardTool` | 是 |  |
| `onSelectTool` | `(tool: WhiteboardTool) => void` | 是 |  |
| `canUndo` | `boolean` | 否 |  |
| `canRedo` | `boolean` | 否 |  |
| `onUndo` | `() => void` | 否 |  |
| `onRedo` | `() => void` | 否 |  |
| `onClear` | `() => void` | 否 |  |
| `onExport` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
