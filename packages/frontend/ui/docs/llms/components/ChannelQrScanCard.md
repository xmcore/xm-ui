# ChannelQrScanCard

- 分类：其他组件
- 源码：`src/components/ChannelConnector/ChannelQrScanCard.tsx`

```ts
import { ChannelQrScanCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `platform` | `'qq' \| 'wechat' \| 'whatsapp'` | 是 |  |
| `qrCodeBase64` | `string \| null` | 否 |  |
| `isStartingDaemon` | `boolean` | 否 |  |
| `isDaemonRunning` | `boolean` | 否 |  |
| `daemonPid` | `number \| null` | 否 |  |
| `onStartDaemon` | `() => void` | 否 |  |
| `onStopDaemon` | `() => void` | 否 |  |
| `onRefreshQr` | `() => void` | 否 |  |
| `onSwitchToMock` | `() => void` | 否 |  |
