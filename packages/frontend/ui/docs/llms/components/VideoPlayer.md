# VideoPlayer

- 分类：媒体特效
- 源码：`src/components/VideoPlayer/types.ts`

```ts
import { VideoPlayer } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `src` | `string` | 是 |  |
| `poster` | `string` | 否 |  |
| `title` | `string` | 否 |  |
| `isFavorite` | `boolean` | 否 |  |
| `onToggleFavorite` | `() => void` | 否 |  |
| `playMode` | `'sequence' \| 'loop' \| 'random' \| 'single'` | 否 |  |
| `onTogglePlayMode` | `() => void` | 否 |  |
| `hasPrev` | `boolean` | 否 |  |
| `hasNext` | `boolean` | 否 |  |
| `onPrevEpisode` | `() => void` | 否 |  |
| `onNextEpisode` | `() => void` | 否 |  |
| `customActionsSlot` | `JSX.Element` | 否 |  |
| `customLeftSlot` | `JSX.Element` | 否 |  |
| `leftOverflowActions` | `VideoOverflowAction[]` | 否 |  |
| `rightOverflowActions` | `VideoOverflowAction[]` | 否 |  |
| `sideToolItems` | `JSX.Element[]` | 否 |  |
| `metaSlot` | `JSX.Element` | 否 | 进度条上方信息，见 VideoControlsProps.metaSlot |
| `still` | `boolean` | 否 | 图集：透明舞台，底栏仍在，不播视频 |
| `silentError` | `boolean` | 否 | 失败时不盖错误层，交给调用方换地址或留在封面上 |
| `autoPlay` | `boolean` | 否 |  |
| `loop` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `fit` | `'contain' \| 'cover'` | 否 | 画面相对窗口。contain 完整放进容器，cover 铺满裁切。默认 contain |
| `onIntrinsicSize` | `(width: number, height: number) => void` | 否 | 解码出画面宽高后回调，预览舞台按真实比例收紧，避免竖屏被锁进 16:9 黑框 |
| `crossOrigin` | `'anonymous' \| 'use-credentials'` | 否 |  |
| `onEnded` | `() => void` | 否 |  |
| `onError` | `(e: Event) => void` | 否 |  |
| `onRetry` | `() => void` | 否 |  |
| `channelsUrl` | `string` | 否 | 仅视频号等专属场景；普通本地文件播放勿传 |
| `onOpenExternal` | `() => void` | 否 |  |
| `externalActionLabel` | `string` | 否 | 配合 onOpenExternal 的通用按钮文案（无 channelsUrl 时使用） |
| `errorTitle` | `string` | 否 |  |
| `errorDescription` | `string` | 否 |  |
| `progressiveWait` | `boolean` | 否 | 边下边播：片头未就绪时自动缓冲重试，对齐迅雷「先加载再播」 |
| `onPlayStateChange` | `(playing: boolean) => void` | 否 |  |
| `onTimeUpdate` | `(currentTime: number, duration: number) => void` | 否 | 播放进度（秒）；边下边播可据此滑动追窗 |
| `onSeekPosition` | `(currentTime: number, duration: number) => void` | 否 | 用户拖动/相对跳转后的目标秒数 |
| `videoStyle` | `JSX.CSSProperties` | 否 | 原生 video 行内样式（如特权画质滤镜） |
| `playbackMemoryKey` | `string` | 否 | 断点续播存储键（localStorage）；与 resumeAtSeconds 取较大值 |
| `resumeAtSeconds` | `number` | 否 | 云端/业务侧续播秒数（可选） |
| `playbackKey` | `string` | 否 | 文件预览登记身份，桌面唱片回控这一份播放器 |
| `decorateHlsConfig` | `(config: Record<string, any>) => Record<string, any>` | 否 | hls.js 配置装饰器：业务侧可注入统一缓存或请求拦截器 |
| `stage` | `boolean` | 否 | 桌面小窗：只留画面和暂停 Logo，底栏交给外面的播控条 |
| `bare` | `boolean` | 否 | 只留画面。播放暂停交给外面那一条播控，单击不自己改播放态 |
| `silent` | `boolean` | 否 | 舞台静音，声音留在主窗口 |
| `pauseLogo` | `string` | 否 | 暂停时盖上的产品 Logo SVG；缺省按当前产品加载 |
| `externalPlaying` | `boolean` | 否 | 舞台跟主窗口的播放状态与进度 |
| `externalTime` | `number` | 否 |  |
| `onStageClick` | `() => void` | 否 |  |
| `onSurfaceReady` | `() => void` | 否 | 舞台首帧，桌面叠层据此结束 pending |
| `skipPoints` | `VideoSkipPoints` | 否 | 片头片尾智能跳过：由调用方注入跳过点，播放器负责执行与可撤销提示 |
