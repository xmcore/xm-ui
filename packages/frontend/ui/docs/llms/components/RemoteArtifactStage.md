# RemoteArtifactStage

- 分类：视效舞台
- 源码：`src/components/fx/RemoteArtifacts/RemoteArtifactStage.tsx`

```ts
import { RemoteArtifactStage } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `mode` | `AssistVisualMode` | 是 |  |
| `brandColor` | `string` | 是 |  |
| `quality` | `RemoteQualityLevel` | 是 |  |
| `audioEnabled` | `boolean` | 是 |  |
| `audioLevel` | `number` | 否 |  |
| `veilActive` | `boolean` | 是 |  |
| `remoteStream` | `MediaStream \| null` | 否 |  |
| `paused` | `boolean` | 否 |  |
| `focused` | `RemoteArtifactKey \| null` | 否 |  |
| `onHover` | `(key: RemoteArtifactKey \| null) => void` | 否 |  |
| `onFocus` | `(key: RemoteArtifactKey \| null) => void` | 否 |  |
| `onWheelAdjust` | `(key: RemoteArtifactKey, direction: 1 \| -1) => void` | 否 |  |
| `onAnchors` | `(anchors: RemoteArtifactAnchor[]) => void` | 否 |  |
| `onArtifactPointerDown` | `(key: RemoteArtifactKey, event: PointerEvent) => void` | 否 |  |
| `hidden` | `RemoteArtifactKey[]` | 否 | 这些法宝不在本舞台绘制（已拖到桌面） |
| `isolate` | `RemoteArtifactKey \| null` | 否 | 锁定聚焦某一法宝（桌面悬浮与窗口内聚焦共用同一舞台） |
| `lifted` | `RemoteArtifactKey \| null` | 否 | 长按已成立、即将拖出的那一件（与唱片同一套弹起） |
| `onReady` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
