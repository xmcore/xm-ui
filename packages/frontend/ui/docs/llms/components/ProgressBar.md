# ProgressBar

- 分类：数据展示
- 源码：`src/components/PlayerControlBar/ProgressBar.tsx`

```ts
import { ProgressBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `currentTime` | `number` | 否 |  |
| `duration` | `number` | 否 |  |
| `progress` | `number` | 否 |  |
| `isDragging` | `boolean` | 否 |  |
| `onSeek` | `(progress: number) => void` | 否 |  |
| `controlsCenterX` | `number` | 否 |  |
| `variant` | `'global' \| 'mini'` | 否 |  |
| `theme` | `'light' \| 'transparent' \| 'dark'` | 否 |  |
| `currentText` | `string` | 否 |  |
| `lyrics` | `Array<{ time: number; text: string }>` | 否 |  |
| `showWaveLyric` | `boolean` | 否 |  |
| `isStandalone` | `boolean` | 否 |  |
| `surface` | `'desktop'` | 否 |  |
| `onHostDiscCenterChange` | `(barLocalCx: number, atControlsCx: number) => void` | 否 |  |
| `class` | `string` | 否 |  |
