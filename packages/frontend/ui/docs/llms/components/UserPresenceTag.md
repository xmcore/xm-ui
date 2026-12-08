# UserPresenceTag

- 分类：其他组件
- 源码：`src/components/UserPresence/UserPresenceTag.tsx`

```ts
import { UserPresenceTag } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `status` | `UserOnlineStatus \| string \| null` | 否 |  |
| `customStatus` | `string \| null` | 否 | 自定义状态说明文字，如 "开会中" |
| `onlineWsCount` | `number \| null` | 否 | 在线 WebSocket 终端连接数，如大于 1 时显示 "N端" |
| `lastActiveAt` | `string \| null` | 否 | 最后活跃时间 ISO 字符串，离线时展示相对时间 |
| `compact` | `boolean` | 否 | 是否隐藏文字仅展示微标签 |
| `showRelativeTime` | `boolean` | 否 | 是否显示相对时间 (默认离线时显示) |
| `class` | `string` | 否 | 自定义 class |
