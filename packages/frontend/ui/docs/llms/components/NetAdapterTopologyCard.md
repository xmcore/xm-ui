# NetAdapterTopologyCard

- 分类：其他组件
- 源码：`src/components/NetAdapterTopologyCard.tsx`

```ts
import { NetAdapterTopologyCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 否 | 卡片标题 |
| `overallOk` | `boolean` | 是 | 整体链路是否健康 |
| `sourceAdapterName` | `string \| null` | 否 | 上游源网卡名称（如 VPN/TUN 或物理网卡） |
| `targetAdapterName` | `string \| null` | 否 | 目标热点虚拟网卡名称 |
| `icsBound` | `boolean` | 否 | ICS 共享是否已绑定 |
| `diagnostics` | `NetDiagnosticStepItem[]` | 否 | 诊断步骤列表 |
| `loading` | `boolean` | 否 | 重新诊断中 |
| `onRefresh` | `() => void` | 否 | 点击刷新诊断 |
| `onBindIcs` | `() => void` | 否 | 一键绑定 ICS（通常在缺失绑定时显示） |
| `class` | `string` | 否 |  |
