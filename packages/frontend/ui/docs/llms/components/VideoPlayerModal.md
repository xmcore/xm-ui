# VideoPlayerModal

- 分类：媒体特效
- 源码：`src/components/VideoPlayer/types.ts`

```ts
import { VideoPlayerModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `url` | `string` | 是 |  |
| `title` | `string` | 否 |  |
| `poster` | `string` | 否 |  |
| `isFavorite` | `boolean` | 否 |  |
| `onToggleFavorite` | `() => void` | 否 |  |
| `playMode` | `'sequence' \| 'loop' \| 'random' \| 'single'` | 否 |  |
| `onTogglePlayMode` | `() => void` | 否 |  |
| `hasPrev` | `boolean` | 否 |  |
| `hasNext` | `boolean` | 否 |  |
| `onPrevEpisode` | `() => void` | 否 |  |
| `onNextEpisode` | `() => void` | 否 |  |
| `crossOrigin` | `'anonymous' \| 'use-credentials'` | 否 |  |
| `channelsUrl` | `string` | 否 | 仅视频号等专属场景；普通本地文件播放勿传 |
| `onOpenExternal` | `() => void` | 否 |  |
| `externalActionLabel` | `string` | 否 |  |
| `errorTitle` | `string` | 否 |  |
| `errorDescription` | `string` | 否 |  |
| `progressiveWait` | `boolean` | 否 | 边下边播：片头未就绪时自动缓冲重试 |
| `onTimeUpdate` | `(currentTime: number, duration: number) => void` | 否 |  |
| `onSeekPosition` | `(currentTime: number, duration: number) => void` | 否 |  |
| `onClose` | `() => void` | 是 |  |
| `onError` | `(e: Event) => void` | 否 |  |
| `onRetry` | `() => void` | 否 |  |
| `episodes` | `VideoEpisodeListData` | 否 | 多集列表：右侧 hover 小三角展开选集抽屉 |
| `onSelectEpisode` | `(path: string) => void` | 否 |  |
| `episodeDrawerExtraTab` | `VideoEpisodeDrawerExtraTab` | 否 |  |
| `customActionsSlot` | `JSX.Element` | 否 |  |
| `videoStyle` | `JSX.CSSProperties` | 否 |  |
| `playbackMemoryKey` | `string` | 否 |  |
| `resumeAtSeconds` | `number` | 否 |  |
| `decorateHlsConfig` | `(config: Record<string, any>) => Record<string, any>` | 否 | hls.js 配置装饰器：业务侧可注入统一缓存或请求拦截器 |
