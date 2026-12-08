# RemoteStarMapHud

- 分类：视效舞台
- 源码：`src/components/fx/RemoteStarMap/RemoteStarMapHud.tsx`

```ts
import { RemoteStarMapHud } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `mode` | `AssistVisualMode` | 是 |  |
| `statusText` | `string` | 是 |  |
| `statusOnline` | `boolean` | 否 |  |
| `inviteCode` | `string` | 否 |  |
| `error` | `string` | 否 |  |
| `connecting` | `boolean` | 否 |  |
| `generating` | `boolean` | 否 |  |
| `localPublicId` | `string` | 否 | 本机 8 位固定识别码（可复制发给对方） |
| `inboundPinHint` | `string` | 否 | 本机被连入时的授权口令提示 |
| `sessionTail` | `string` | 否 |  |
| `variant` | `'panel' \| 'overlay' \| 'stealth'` | 否 | panel=独立白卡；overlay=浅色浮层；stealth=深空指挥条 |
| `onConnectCode` | `(code: string, guestPin?: string) => void \| Promise<void>` | 是 |  |
| `onGenerateHostCode` | `() => void` | 是 |  |
| `onPrepareShare` | `() => Promise<{ inviteCode?: string publicId?: string guestPin?: string } \| null>` | 否 |  |
| `onOpenWol` | `() => void` | 否 |  |
| `onOpenLan` | `() => void` | 否 |  |
| `onOpenDevices` | `() => void` | 否 | 打开同账号设备与最近连接 |
| `onDisconnect` | `() => void` | 否 |  |
| `inboundPolicy` | `InboundGuestPolicy` | 否 |  |
| `inboundPolicySaving` | `boolean` | 否 |  |
| `onInboundPolicyChange` | `(p: InboundGuestPolicy) => void` | 否 |  |
| `historyOrbit` | `RemoteHistoryOrbitItem[]` | 否 |  |
| `onHistorySelect` | `(publicId: string) => void` | 否 |  |
| `onHistoryEdit` | `(publicId: string) => void` | 否 |  |
| `onHistoryDelete` | `(publicId: string) => void` | 否 |  |
| `class` | `string` | 否 |  |
