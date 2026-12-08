# NowPlayingModal

- 分类：其他组件
- 源码：`src/components/NowPlaying/NowPlayingModal.tsx`

```ts
import { NowPlayingModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `title` | `string` | 否 |  |
| `artist` | `string` | 否 |  |
| `album` | `string` | 否 |  |
| `subtitle` | `string` | 否 |  |
| `coverUrl` | `string` | 否 |  |
| `isPlaying` | `boolean` | 是 |  |
| `currentTime` | `number` | 否 |  |
| `duration` | `number` | 否 |  |
| `progress` | `number` | 否 |  |
| `volume` | `number` | 否 |  |
| `isMuted` | `boolean` | 否 |  |
| `playMode` | `'sequence' \| 'loop' \| 'random' \| 'single'` | 否 |  |
| `isFavorite` | `boolean` | 否 |  |
| `lyrics` | `Array<{ time: number; text: string }>` | 否 |  |
| `currentLyric` | `string` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
| `onPrev` | `() => void` | 否 |  |
| `onNext` | `() => void` | 否 |  |
| `onSeek` | `(progress: number) => void` | 否 |  |
| `onVolumeChange` | `(vol: number) => void` | 否 |  |
| `onToggleMute` | `() => void` | 否 |  |
| `onTogglePlayMode` | `() => void` | 否 |  |
| `onToggleFavorite` | `() => void` | 否 |  |
| `extraTools` | `JSX.Element` | 否 |  |
| `centerStageSlot` | `JSX.Element` | 否 | 自定义中央视听舞台扩展插槽 (若未指定则默认呈现黑胶拟真旋转 + 环形同心光环) |
| `children` | `JSX.Element` | 否 |  |
