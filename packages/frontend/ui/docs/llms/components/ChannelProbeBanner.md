# ChannelProbeBanner

- 分类：其他组件
- 源码：`src/components/ChannelConnector/ChannelProbeBanner.tsx`

```ts
import { ChannelProbeBanner } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `platform` | `'qq' \| 'wechat' \| 'whatsapp'` | 是 |  |
| `isProbing` | `boolean` | 是 |  |
| `probeResult` | `ChannelProbeInfo \| null` | 是 |  |
| `onRefreshProbe` | `() => void` | 是 |  |
| `onAutoConnect` | `() => void` | 是 |  |
| `isConnecting` | `boolean` | 否 |  |
