# VideoPlayerSkipLayer

- 分类：媒体特效
- 源码：`src/components/VideoPlayer/VideoPlayerSkipLayer.tsx`

```ts
import { VideoPlayerSkipLayer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `skipPoints` | `() => VideoSkipPoints \| undefined` | 是 |  |
| `currentTime` | `() => number` | 是 |  |
| `duration` | `() => number` | 是 |  |
| `playing` | `() => boolean` | 是 |  |
| `getVideo` | `() => HTMLVideoElement \| undefined` | 是 |  |
| `seekTo` | `(seconds: number) => void` | 是 | 宿主统一的 seek 通道（兼容流式 seek 偏移与缓冲区冻结） |
