# RubikMediaCube

- 分类：其他组件
- 源码：`src/components/MediaCube3D/RubikMediaCube.tsx`

```ts
import { RubikMediaCube } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `coverUrl` | `string` | 否 |  |
| `isPlaying` | `boolean` | 否 |  |
| `active` | `boolean \| (() => boolean)` | 否 |  |
| `rhythmEnergy` | `number` | 否 |  |
| `glowColor` | `string` | 否 |  |
| `sampleAudio` | `() => { bass: number; treble: number }` | 否 |  |
| `currentLyricText` | `string` | 否 | 当前歌词句（环绕光带正前方字槽，带卡拉 OK 扫光） |
| `nextLyricText` | `string` | 否 | 下一句（光带右后方字槽，换句时绕到正面） |
| `lyricLineDuration` | `number` | 否 | 当前句时长（秒），驱动扫光速度；缺省 4 秒 |
| `lyricFallbackTitle` | `string` | 否 | 无歌词时的曲名兜底 |
| `lyricArtist` | `string` | 否 |  |
| `hasTimedLyrics` | `boolean` | 否 |  |
| `onScrambleStateChange` | `(scrambled: boolean) => void` | 否 |  |
| `onReady` | `(handle: RubikMediaCubeHandle) => void` | 否 |  |
| `onFirstFrame` | `() => void` | 否 | 首个「封面已贴好」的画面真正上屏后回调一次（比 onReady 晚：onReady 时引擎刚建好，画面还是占位色） |
| `initialRotation` | `{ rotX: number; rotY: number }` | 否 | 初始环视姿态（仅创建时读取一次） |
| `fill` | `boolean` | 否 | 撑满容器：取消 540×460 视口上限与 260px 最小高度（桌面悬浮件等自定尺寸场景） |
| `class` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
