# VinylController

- 分类：媒体特效
- 源码：`src/components/NowPlaying/VinylController.tsx`

```ts
import { VinylController } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `track` | `any` | 否 |  |
| `title` | `string` | 否 |  |
| `artist` | `string` | 否 |  |
| `coverUrl` | `string` | 否 |  |
| `isPlaying` | `boolean` | 是 |  |
| `active` | `boolean` | 否 |  |
| `size` | `number \| 'auto'` | 否 |  |
| `gap` | `string` | 否 |  |
| `btnClass` | `string` | 否 |  |
| `prevIconClass` | `string` | 否 |  |
| `nextIconClass` | `string` | 否 |  |
| `preventMouseDown` | `boolean` | 否 |  |
| `showTooltip` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties \| string` | 否 |  |
| `btnStyle` | `JSX.CSSProperties \| string` | 否 |  |
| `playBtnId` | `string` | 否 |  |
| `playBtnAriaLabel` | `string` | 否 |  |
| `enableParticles` | `boolean` | 否 |  |
| `enableVortexPortal` | `boolean` | 否 |  |
| `theme` | `'light' \| 'dark'` | 否 |  |
| `ambientPalette` | `AmbientPalette` | 否 |  |
| `particleColor` | `string` | 否 |  |
| `colors` | `string[]` | 否 |  |
| `onTriggerVortex` | `() => void` | 否 |  |
| `onPlay` | `(track: any) => void` | 否 |  |
| `onPrev` | `() => void` | 否 |  |
| `onNext` | `() => void` | 否 |  |
| `hasPrev` | `boolean` | 否 |  |
| `hasNext` | `boolean` | 否 |  |
| `onPlayPauseClick` | `(e: MouseEvent) => void` | 否 |  |
| `surface` | `'desktop'` | 否 | 桌面透明叠层：上一首 / 下一首用壁纸双墨 |
| `mediaMode` | `'audio' \| 'video'` | 否 | 拖到桌面后的呈现：默认音频唱片；视频为桌面小窗 |
| `videoPath` | `string` | 否 |  |
| `videoPlayUrl` | `string` | 否 |  |
| `videoVolume` | `number` | 否 |  |
| `videoMuted` | `boolean` | 否 |  |
| `videoPlaybackRate` | `number` | 否 |  |
| `playbackTime` | `number` | 否 |  |
| `playbackDuration` | `number` | 否 |  |
| `detachId` | `string` | 否 |  |
| `onSeek` | `(progress: number) => void` | 否 |  |
