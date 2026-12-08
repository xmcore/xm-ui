# ChronoCurvedControlBar

- 分类：其他组件
- 源码：`src/components/fx/canvasui/ChronoDial/ChronoCurvedControlBar.solid.tsx`

```ts
import { ChronoCurvedControlBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `cx` | `number` | 是 |  |
| `cy` | `number` | 是 |  |
| `radius` | `number` | 是 |  |
| `midAngle` | `number` | 是 |  |
| `duration` | `number` | 否 |  |
| `startSec` | `number` | 否 |  |
| `endSec` | `number` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `cutDurationText` | `string` | 是 |  |
| `exportDir` | `string` | 否 |  |
| `isDraggingRange` | `boolean` | 否 |  |
| `volume` | `number` | 否 |  |
| `isMuted` | `boolean` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
| `onExecuteCut` | `() => void` | 否 |  |
| `onSelectExportDir` | `() => void` | 否 |  |
| `onRangeChange` | `(startSec: number, endSec: number) => void` | 否 |  |
| `onSeek` | `(sec: number) => void` | 否 |  |
| `onToggleMute` | `() => void` | 否 |  |
| `onVolumeChange` | `(v: number) => void` | 否 |  |
| `onControlBarHover` | `(hovered: boolean) => void` | 否 |  |
