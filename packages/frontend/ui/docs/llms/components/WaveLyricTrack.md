# WaveLyricTrack

- 分类：媒体特效
- 源码：`src/components/PlayerControlBar/useWaveLyricStream.ts`

```ts
import { WaveLyricTrack } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `svgWidth` | `number` | 是 |  |
| `getArcGeometry` | `() => ArcGeometry \| null` | 是 |  |
| `verticalOffset` | `number` | 否 |  |
| `isStandalone` | `boolean` | 否 |  |
| `variant` | `'global' \| 'mini'` | 否 |  |
| `theme` | `'light' \| 'transparent' \| 'dark'` | 否 |  |
| `currentText` | `string` | 否 |  |
| `lyrics` | `Array<{ time: number; text: string }>` | 否 |  |
| `currentTime` | `number` | 否 |  |
