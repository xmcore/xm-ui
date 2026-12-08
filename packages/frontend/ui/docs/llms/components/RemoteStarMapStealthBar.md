# RemoteStarMapStealthBar

- 分类：视效舞台
- 源码：`src/components/fx/RemoteStarMap/RemoteStarMapStealthBar.tsx`

```ts
import { RemoteStarMapStealthBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `mode` | `AssistVisualMode` | 是 |  |
| `connecting` | `boolean` | 否 |  |
| `generating` | `boolean` | 否 |  |
| `localPublicId` | `string` | 否 |  |
| `inviteCode` | `string` | 否 |  |
| `inboundPinHint` | `string` | 否 |  |
| `onConnectCode` | `(code: string, guestPin?: string) => void \| Promise<void>` | 是 |  |
| `onGenerateHostCode` | `() => void` | 是 |  |
| `onPrepareShare` | `() => Promise<{ inviteCode?: string publicId?: string guestPin?: string } \| null>` | 否 |  |
| `onDisconnect` | `() => void` | 否 |  |
| `onOpenLan` | `() => void` | 否 | 打开局域网直连 |
| `onOpenDevices` | `() => void` | 否 | 打开同账号设备与最近连接 |
| `inboundPolicy` | `InboundGuestPolicy` | 否 |  |
| `inboundPolicySaving` | `boolean` | 否 |  |
| `onInboundPolicyChange` | `(p: InboundGuestPolicy) => void` | 否 |  |
