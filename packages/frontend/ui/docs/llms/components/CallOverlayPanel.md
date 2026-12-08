# CallOverlayPanel

- 分类：其他组件
- 源码：`src/components/CallOverlayPanel.tsx`

```ts
import { CallOverlayPanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `minimized` | `boolean` | 否 |  |
| `onToggleMinimize` | `() => void` | 否 |  |
| `peerName` | `string` | 是 |  |
| `peerAvatar` | `string` | 否 |  |
| `callType` | `'audio' \| 'video'` | 是 |  |
| `status` | `CallStatus` | 是 |  |
| `durationSec` | `number` | 否 |  |
| `muted` | `boolean` | 否 |  |
| `cameraOff` | `boolean` | 否 |  |
| `speakerOn` | `boolean` | 否 |  |
| `onToggleMute` | `() => void` | 否 |  |
| `onToggleCamera` | `() => void` | 否 |  |
| `onToggleSpeaker` | `() => void` | 否 |  |
| `onAccept` | `() => void` | 否 |  |
| `onReject` | `() => void` | 否 |  |
| `onHangup` | `() => void` | 否 |  |
| `localVideoRef` | `(el: HTMLVideoElement) => void` | 否 |  |
| `remoteVideoRef` | `(el: HTMLVideoElement) => void` | 否 |  |
