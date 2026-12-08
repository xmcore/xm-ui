# ScreenCaptureOverlay

- 分类：媒体特效
- 源码：`src/components/ScreenCapture/types.ts`

```ts
import { ScreenCaptureOverlay } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `desktopImage` | `string \| null` | 否 |  |
| `detectedWindows` | `Array<{ x: number; y: number; w: number; h: number }>` | 否 |  |
| `screenBounds` | `{ left: number; top: number; width: number; height: number }` | 否 |  |
| `playAudio` | `boolean` | 否 |  |
| `onClose` | `() => void` | 是 |  |
| `onSuccess` | `(result: ScreenCaptureResult) => void` | 否 |  |
| `onPin` | `(pin: ScreenCapturePinItem) => void` | 否 |  |
| `onOcr` | `(dataUrl: string) => void` | 否 |  |
| `onTranslate` | `(dataUrl: string) => void` | 否 |  |
