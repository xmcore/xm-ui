# MediaRangeCutter

- 分类：媒体特效
- 源码：`src/components/MediaRangeCutter/types.ts`

```ts
import { MediaRangeCutter } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `totalDuration` | `number` | 否 | 媒体总时长 (秒)，默认 60 |
| `start` | `number` | 是 | 当前切片起始秒数 (秒) |
| `duration` | `number` | 是 | 当前切片时长 (秒) |
| `currentTime` | `number` | 否 | 当前播放头所在秒数 (秒) |
| `isPlaying` | `boolean` | 否 | 是否正在试听播放 |
| `minDuration` | `number` | 否 | 最小切片时长 (秒)，默认 3 |
| `maxDuration` | `number` | 否 | 最大切片时长 (秒)，默认 60 |
| `themeColor` | `string` | 否 | 主题色，默认 var(--brand, #e11d48) |
| `format` | `'m4r' \| 'mp3'` | 否 | 选中的铃声格式：'m4r' \| 'mp3' |
| `onFormatChange` | `(format: 'm4r' \| 'mp3') => void` | 否 | 格式变更回调 |
| `onChange` | `(range: { start: number; duration: number; end: number }) => void` | 是 | 起始时间与时长变化回调 |
| `onSeek` | `(time: number) => void` | 否 | 试听播放头拖动跳转回调 |
| `onTogglePlay` | `() => void` | 否 | 点击试听/暂停回调 |
| `class` | `string` | 否 | 额外的容器类名 |
