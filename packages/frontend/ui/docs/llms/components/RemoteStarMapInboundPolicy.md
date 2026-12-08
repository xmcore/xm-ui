# RemoteStarMapInboundPolicy

- 分类：视效舞台
- 源码：`src/components/fx/RemoteStarMap/RemoteStarMapInboundPolicy.tsx`

```ts
import { RemoteStarMapInboundPolicy } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `policy` | `InboundGuestPolicy` | 是 |  |
| `saving` | `boolean` | 否 |  |
| `onPolicyChange` | `(p: InboundGuestPolicy) => void` | 是 |  |
| `fillTrigger` | `boolean` | 否 | 与底栏「局域网」等同列拉满，避免网格单元内留白 |
