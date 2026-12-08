# CaptureToolbar

- 分类：其他组件
- 源码：`src/components/ScreenCapture/CaptureToolbar.tsx`

```ts
import { CaptureToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `activeTool` | `ScreenCaptureToolType` | 是 |  |
| `color` | `string` | 是 |  |
| `lineWidth` | `number` | 是 |  |
| `fontSize` | `number` | 是 |  |
| `canUndo` | `boolean` | 是 |  |
| `pinLoading` | `boolean` | 否 |  |
| `onSelectTool` | `(tool: ScreenCaptureToolType) => void` | 是 |  |
| `onColorChange` | `(color: string) => void` | 是 |  |
| `onLineWidthChange` | `(width: number) => void` | 是 |  |
| `onFontSizeChange` | `(size: number) => void` | 是 |  |
| `onUndo` | `() => void` | 是 |  |
| `onSave` | `() => void` | 是 |  |
| `onPin` | `() => void` | 是 |  |
| `onOcr` | `() => void` | 是 |  |
| `onTranslate` | `() => void` | 是 |  |
| `onShare` | `() => void` | 是 |  |
| `selectedEmoji` | `string` | 否 |  |
| `onEmojiChange` | `(emoji: string) => void` | 否 |  |
| `onCancel` | `() => void` | 是 |  |
| `onConfirm` | `() => void` | 是 |  |
