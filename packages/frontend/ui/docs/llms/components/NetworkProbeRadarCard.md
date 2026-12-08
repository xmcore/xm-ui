# NetworkProbeRadarCard

- 分类：其他组件
- 源码：`src/components/NetworkProbeRadarCard.tsx`

```ts
import { NetworkProbeRadarCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 |  |
| `subnetOrEndpoint` | `string` | 是 |  |
| `onlineCount` | `number` | 是 |  |
| `avgLatencyMs` | `number` | 否 |  |
| `scanning` | `boolean` | 否 |  |
| `onTriggerScan` | `() => void` | 否 |  |
