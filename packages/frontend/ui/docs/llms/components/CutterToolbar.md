# CutterToolbar

- 分类：其他组件
- 源码：`src/components/MediaRangeCutter/CutterToolbar.tsx`

```ts
import { CutterToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `duration` | `number` | 是 |  |
| `totalDuration` | `number` | 是 |  |
| `zoom` | `number` | 是 |  |
| `minZoom` | `number` | 否 |  |
| `maxZoom` | `number` | 否 |  |
| `onAdjustStart` | `(delta: number) => void` | 是 |  |
| `onApplyPresetDuration` | `(duration: number) => void` | 是 |  |
| `onSelectAll` | `() => void` | 是 |  |
| `onZoomIn` | `() => void` | 是 |  |
| `onZoomOut` | `() => void` | 是 |  |
| `onResetZoom` | `() => void` | 是 |  |
| `onFocusSelection` | `() => void` | 是 |  |
