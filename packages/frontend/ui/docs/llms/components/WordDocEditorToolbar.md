# WordDocEditorToolbar

- 分类：其他组件
- 源码：`src/components/FilePreview/WordDocEditorToolbar.tsx`

```ts
import { WordDocEditorToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `isEditing` | `boolean` | 是 |  |
| `onToggleEditing` | `() => void` | 是 |  |
| `showOutline` | `boolean` | 是 |  |
| `onToggleOutline` | `() => void` | 是 |  |
| `headingCount` | `number` | 是 |  |
| `zoomLevel` | `number` | 是 |  |
| `onZoomChange` | `(delta: number) => void` | 是 |  |
| `wordCount` | `number` | 是 |  |
| `onCopyAll` | `() => void` | 是 |  |
| `copied` | `boolean` | 是 |  |
| `onExecCommand` | `(cmd: string, value?: string) => void` | 是 |  |
| `onInsertImage` | `() => void` | 是 |  |
| `onInsertTable` | `() => void` | 是 |  |
| `onInsertCallout` | `() => void` | 是 |  |
| `onInsertDivider` | `() => void` | 是 |  |
| `onSave` | `() => void` | 否 |  |
| `isSaving` | `boolean` | 否 |  |
| `onOpenNative` | `() => void` | 否 |  |
