# PlayerControlBar

- 分类：媒体特效
- 源码：`src/components/PlayerControlBar/index.tsx`

```ts
import { PlayerControlBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 |  |
| `artist` | `string` | 否 |  |
| `album` | `string` | 否 |  |
| `coverUrl` | `string` | 否 |  |
| `subtitle` | `string` | 否 |  |
| `isPlaying` | `boolean` | 是 |  |
| `isFavorite` | `boolean` | 否 |  |
| `currentTime` | `number` | 否 |  |
| `duration` | `number` | 否 |  |
| `progress` | `number` | 否 |  |
| `volume` | `number` | 否 |  |
| `isMuted` | `boolean` | 否 |  |
| `playMode` | `'sequence' \| 'loop' \| 'random' \| 'single'` | 否 |  |
| `theme` | `'light' \| 'transparent' \| 'dark'` | 否 |  |
| `enableParticles` | `boolean` | 否 |  |
| `enableKeyboardShortcuts` | `boolean` | 否 |  |
| `showWaveLyric` | `boolean` | 否 |  |
| `currentWaveText` | `string` | 否 |  |
| `lyrics` | `Array<{ time: number; text: string }>` | 否 |  |
| `onTogglePlay` | `() => void` | 否 |  |
| `onPrev` | `() => void` | 否 |  |
| `onNext` | `() => void` | 否 |  |
| `onSeek` | `(progress: number) => void` | 否 |  |
| `onVolumeChange` | `(vol: number) => void` | 否 |  |
| `onToggleMute` | `() => void` | 否 |  |
| `onTogglePlayMode` | `() => void` | 否 |  |
| `onToggleFavorite` | `() => void` | 否 |  |
| `detachId` | `string` | 否 | 桌面会话 id，预览里用素材 id，避免同一条音轨再拖出一份 |
| `onToggleLyric` | `() => void` | 否 |  |
| `onOpenFullscreen` | `() => void` | 否 |  |
| `onOpenSettings` | `() => void` | 否 |  |
| `showCoverBg` | `boolean` | 否 |  |
| `coverBgUrl` | `string` | 否 |  |
| `bare` | `boolean` | 否 | 裸条：无背景，只留拱起的进度曲线和上一首 / 唱片 / 下一首 |
| `surface` | `'desktop'` | 否 | 桌面透明叠层：进度与切歌键按壁纸双墨上色 |
| `isStandalone` | `boolean` | 否 |  |
| `hideVolume` | `boolean` | 否 |  |
| `storageKey` | `string` | 否 |  |
| `centerControls` | `JSX.Element` | 否 |  |
| `leftSection` | `JSX.Element` | 否 |  |
| `collapsed` | `boolean` | 否 |  |
| `userWidget` | `JSX.Element` | 否 |  |
| `extraTools` | `JSX.Element` | 否 |  |
| `targetCenterX` | `number` | 否 |  |
| `barLeft` | `number` | 否 |  |
| `onNavigateToPlayer` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
