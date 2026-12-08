# VideoControls

- 分类：其他组件
- 源码：`src/components/VideoPlayer/types.ts`

```ts
import { VideoControls } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `playing` | `boolean` | 是 |  |
| `currentTime` | `number` | 是 |  |
| `duration` | `number` | 是 |  |
| `volume` | `number` | 是 |  |
| `muted` | `boolean` | 是 |  |
| `speed` | `number` | 是 |  |
| `progress` | `number` | 是 |  |
| `visible` | `boolean` | 是 |  |
| `poster` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `isFavorite` | `boolean` | 否 |  |
| `onToggleFavorite` | `() => void` | 否 |  |
| `playMode` | `'sequence' \| 'loop' \| 'random' \| 'single'` | 否 |  |
| `onTogglePlayMode` | `() => void` | 否 |  |
| `isFullscreen` | `boolean` | 否 |  |
| `hasPrev` | `boolean` | 否 |  |
| `hasNext` | `boolean` | 否 |  |
| `onPrevEpisode` | `() => void` | 否 |  |
| `onNextEpisode` | `() => void` | 否 |  |
| `onTogglePlay` | `() => void` | 是 |  |
| `onSeek` | `(percent: number) => void` | 是 |  |
| `onSeekRelative` | `(seconds: number) => void` | 是 |  |
| `onVolumeChange` | `(volume: number) => void` | 是 |  |
| `onToggleMute` | `() => void` | 是 |  |
| `onSpeedChange` | `(speed: number) => void` | 是 |  |
| `onToggleFullscreen` | `() => void` | 否 |  |
| `customActionsSlot` | `JSX.Element` | 否 |  |
| `customLeftSlot` | `JSX.Element` | 否 |  |
| `leftOverflowActions` | `VideoOverflowAction[]` | 否 | 控制条已折叠成三个点时，并入左右菜单，不再在点旁边再排图标 |
| `rightOverflowActions` | `VideoOverflowAction[]` | 否 |  |
| `sideToolItems` | `JSX.Element[]` | 否 | 铺开时与快进、倍速、音量、全屏合并后对半排到左右 |
| `metaSlot` | `JSX.Element` | 否 | 进度条上方信息。原来放歌词的位置，主页用来放作者和文案 |
| `detachSrc` | `string` | 否 | 与主窗 `<video src>` 一致，拖到桌面后播同一路画面 |
| `detachId` | `string` | 否 | 桌面会话 id。预览里用素材 id，避免同一条视频再点时从头播 |
