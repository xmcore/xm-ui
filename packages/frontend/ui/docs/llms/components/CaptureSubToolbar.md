# CaptureSubToolbar

- 分类：其他组件
- 源码：`src/components/ScreenCapture/CaptureSubToolbar.tsx`

```ts
import { CaptureSubToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `tool` | `ScreenCaptureToolType` | 是 |  |
| `color` | `string` | 是 |  |
| `lineWidth` | `number` | 是 |  |
| `fontSize` | `number` | 是 |  |
| `selectedEmoji` | `string` | 否 |  |
| `onEmojiChange` | `(emoji: string) => void` | 否 |  |
| `onColorChange` | `(color: string) => void` | 是 |  |
| `onLineWidthChange` | `(width: number) => void` | 是 |  |
| `onFontSizeChange` | `(size: number) => void` | 是 |  |
