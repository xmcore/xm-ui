# ArtistStatsChart

- 分类：其他组件
- 源码：`src/components/ArtistStatsChart/ArtistStatsChart.tsx`

```ts
import { ArtistStatsChart } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `tracks` | `any[]` | 是 |  |
| `mode` | `'artist' \| 'track_frequency'` | 否 |  |
| `filterArtist` | `string \| null` | 否 |  |
| `onFilterChange` | `(artistName: string \| null) => void` | 否 |  |
| `currentPlayingArtist` | `string \| null` | 否 |  |
| `currentPlayingTrackId` | `string \| null` | 否 |  |
| `currentPlayingTrackTitle` | `string \| null` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `onPlayTrack` | `(track: any, trackList: any[]) => void` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
| `artistCovers` | `Map<string, string>` | 否 |  |
| `class` | `string` | 否 |  |
| `VinylDiscComponent` | `Component<any>` | 否 |  |
| `getFallbackCoverUrl` | `(track: any) => string` | 否 |  |
