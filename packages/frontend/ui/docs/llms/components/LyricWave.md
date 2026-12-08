# LyricWave

- 分类：媒体特效
- 源码：`src/components/NowPlaying/LyricWave.tsx`

```ts
import { LyricWave } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `lyric` | `string` | 否 |  |
| `prevLyric` | `string` | 否 |  |
| `nextLyric` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `artist` | `string` | 否 |  |
| `album` | `string` | 否 |  |
| `isNebulaMode` | `boolean` | 否 |  |
| `currentLyricIndex` | `number` | 否 |  |
| `lyricsList` | `Array<{ time: number; text: string }>` | 否 |  |
| `onLyricClick` | `(index: number) => void` | 否 |  |
