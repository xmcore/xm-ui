# DeviceLensSelector

- 分类：其他组件
- 源码：`src/components/DualCameraStage/DeviceLensSelector.tsx`

```ts
import { DeviceLensSelector } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `devices` | `CameraDeviceOption[]` | 是 |  |
| `rearDeviceId` | `string` | 是 |  |
| `frontDeviceId` | `string` | 是 |  |
| `resolution` | `CameraResolutionTier` | 是 |  |
| `onRearDeviceChange` | `(deviceId: string) => void` | 是 |  |
| `onFrontDeviceChange` | `(deviceId: string) => void` | 是 |  |
| `onResolutionChange` | `(tier: CameraResolutionTier) => void` | 是 |  |
| `onRefreshDevices` | `() => void` | 是 |  |
| `refreshing` | `boolean` | 否 |  |
| `onToggleStreams` | `() => void` | 否 |  |
| `streamsActive` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
