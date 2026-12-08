# RecentPlayStatsChart

- 分类：其他组件
- 源码：`src/components/RecentPlayStatsChart/RecentPlayStatsChart.tsx`

```ts
import { RecentPlayStatsChart } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `tracks` | `any[]` | 是 |  |
| `currentTrackId` | `string \| null` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `onPlayTrack` | `(track: any, trackList: any[]) => void` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
| `VinylDiscComponent` | `Component<any>` | 否 |  |
