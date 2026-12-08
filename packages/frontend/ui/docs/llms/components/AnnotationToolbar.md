# AnnotationToolbar

- 分类：其他组件
- 源码：`src/components/ImageAnnotationEditor/AnnotationToolbar.tsx`

```ts
import { AnnotationToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `currentTool` | `AnnotationToolType` | 是 |  |
| `onSelectTool` | `(tool: AnnotationToolType) => void` | 是 |  |
| `currentColor` | `string` | 是 |  |
| `onSelectColor` | `(color: string) => void` | 是 |  |
| `currentWidth` | `number` | 是 |  |
| `onSelectWidth` | `(width: number) => void` | 是 |  |
| `canUndo` | `boolean` | 是 |  |
| `canRedo` | `boolean` | 是 |  |
| `onUndo` | `() => void` | 是 |  |
| `onRedo` | `() => void` | 是 |  |
| `onClear` | `() => void` | 是 |  |
| `onSave` | `() => void` | 是 |  |
| `onCancel` | `() => void` | 否 |  |
| `saving` | `boolean` | 否 |  |
