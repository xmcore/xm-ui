# VideoPlaybackProgress

- 分类：其他组件
- 源码：`src/components/VideoPlaybackProgress.tsx`

```ts
import { VideoPlaybackProgress } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `percent` | `number` | 是 | 0–100 |
| `currentTime` | `number` | 否 |  |
| `duration` | `number` | 否 |  |
| `positionLabel` | `string` | 否 |  |
| `durationLabel` | `string` | 否 |  |
| `onSeek` | `(progress: number) => void` | 否 |  |
| `trailing` | `JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
