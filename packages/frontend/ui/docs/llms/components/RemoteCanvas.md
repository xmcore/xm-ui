# RemoteCanvas

- 分类：视效舞台
- 源码：`src/components/RemoteControl/types.ts`

```ts
import { RemoteCanvas } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `stream` | `MediaStream \| null` | 否 | 远端视频流 (WebRTC MediaStream) |
| `frameData` | `Uint8Array \| Blob \| string \| null` | 否 | 或者二进制静态帧图像数据 (JPEG/WebP Uint8Array / Blob / DataURL) |
| `displayMode` | `RemoteDisplayMode` | 否 | 显示模式，默认 'fit' |
| `targetWidth` | `number` | 否 | 真实分辨率（宽/高） |
| `targetHeight` | `number` | 否 |  |
| `onInputEvent` | `(event: RemoteInputEvent) => void` | 否 | 用户鼠标与键盘操作事件上报回调 |
| `interactive` | `boolean` | 否 | 是否允许键盘鼠标控制（若为只读观摩模式设为 false） |
| `metrics` | `RemoteQualityMetrics \| null` | 否 | 网络质量指标（传入则在左下角渲染 HUD 悬浮指示） |
| `audioEnabled` | `boolean` | 否 | 顺风耳：是否播放远端系统声音（默认静音） |
| `volume` | `number` | 否 | 远端声音播放音量 0~1（默认 0.8） |
| `touchMode` | `RemoteTouchMode` | 否 | 触屏操控模式，默认 'direct'（点哪里就点哪里）；'trackpad' 为触控板模式 |
| `class` | `string` | 否 |  |
