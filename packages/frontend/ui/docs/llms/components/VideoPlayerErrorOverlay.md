# VideoPlayerErrorOverlay

- 分类：媒体特效
- 源码：`src/components/VideoPlayer/VideoPlayerErrorOverlay.tsx`

```ts
import { VideoPlayerErrorOverlay } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `isRetrying` | `boolean` | 是 |  |
| `channelsUrl` | `string` | 否 | 仅微信视频号等专属场景传入；普通本地/直链播放严禁传入 |
| `onOpenExternal` | `() => void` | 否 | 外部打开回调；无 channelsUrl 时须配合 externalActionLabel，禁止默认真空回调 |
| `externalActionLabel` | `string` | 否 | 外部打开按钮文案（无 channelsUrl 时的通用文案） |
| `onRetry` | `() => void` | 否 |  |
| `errorTitle` | `string` | 否 | 通用错误标题（非视频号） |
| `errorDescription` | `string` | 否 | 通用错误说明（非视频号） |
