# RemotePairCard

- 分类：视效舞台
- 源码：`src/components/RemoteControl/RemotePairCard.tsx`

```ts
import { RemotePairCard } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `deviceName` | `string` | 是 | 当前本机设备名称 |
| `publicId` | `string` | 否 | 8 位固定识别码（纯数字，好友长期连接用） |
| `ephemeralInviteCode` | `string` | 否 | 6 位临时邀请码（生成被控码等待时展示） |
| `pairingPin` | `string` | 否 | 授权访问口令（字母+数字，无易混字符） |
| `isOnline` | `boolean` | 是 | 在线状态 |
| `isControlled` | `boolean` | 否 | 当前是否正处于被控制状态 |
| `localIps` | `string[]` | 否 | 局域网真实 IPv4 列表 |
| `onRefreshPin` | `() => void` | 否 | 刷新临时密码回调 |
| `onStopControl` | `() => void` | 否 | 断开当前协助连接回调 |
| `variant` | `'card' \| 'overlay'` | 否 | card=独立白卡；overlay=浮于星图的本机身份条 |
| `class` | `string` | 否 |  |
