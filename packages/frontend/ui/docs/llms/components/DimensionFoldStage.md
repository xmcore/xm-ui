# DimensionFoldStage

- 分类：其他组件
- 源码：`src/components/fx/canvasui/DimensionFold/DimensionFoldStage.solid.tsx`

```ts
import { DimensionFoldStage } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `mode` | `DimensionFoldMode` | 否 |  |
| `progress` | `number` | 否 |  |
| `innerRadiusRatio` | `number` | 否 |  |
| `primaryColor` | `string` | 否 |  |
| `accentColor` | `string` | 否 |  |
| `interactive` | `boolean` | 否 |  |
| `compressMode` | `CompressOptionMode` | 否 |  |
| `mediaInfo` | `{ fileName?: string; fileSizeBytes?: number; width?: number; height?: number } \| null` | 否 |  |
| `outputPath` | `string` | 否 |  |
| `estBytes` | `number` | 否 |  |
| `savedPercent` | `number` | 否 |  |
| `hasVideo` | `boolean` | 否 |  |
| `videoSrc` | `string` | 否 |  |
| `videoBackground` | `JSX.Element` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `currentTime` | `number` | 否 |  |
| `class` | `string` | 否 |  |
| `children` | `JSX.Element` | 否 |  |
| `onModeChange` | `(mode: CompressOptionMode) => void` | 否 |  |
| `onPickFile` | `() => void` | 否 |  |
| `onSelectExportDir` | `() => void` | 否 |  |
| `onStartCompress` | `() => void` | 否 |  |
| `onCancelCompress` | `() => void` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
| `onTimeUpdate` | `(time: number) => void` | 否 |  |
| `onProgressTick` | `(smoothPercent: number) => void` | 否 |  |
