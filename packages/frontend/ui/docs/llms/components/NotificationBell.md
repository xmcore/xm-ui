# NotificationBell

- 分类：反馈交互
- 源码：`src/components/Notification/types.ts`

```ts
import { NotificationBell } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `unreadCount` | `number` | 否 | 手动控制的未读数，未传入时若 enableAutoFetch 为 true 则自动请求 |
| `enableAutoFetch` | `boolean` | 否 | 是否开启自动未读轮询与同步，默认 true |
| `pollInterval` | `number` | 否 | 轮询间隔毫秒数，默认 15000 (15秒) |
| `apiBase` | `string` | 否 | 自定义拉取 API Base，如 '/api/notifications' |
| `onNavigate` | `(url: string) => void` | 否 | 点击消息条目导航跳转时的回调 |
| `onMarkRead` | `(id: string) => void` | 否 | 点击单条消息标记已读回调 |
| `onMarkAllRead` | `() => void` | 否 | 一键全部已读回调 |
| `onArchive` | `(id: string) => void` | 否 | 清除/归档消息回调 |
| `placement` | `'bottomRight' \| 'bottomLeft'` | 否 | 弹出面板对齐方向 |
| `size` | `'sm' \| 'xs'` | 否 | 尺寸统一默认为 sm |
| `class` | `string` | 否 | 额外样式类名 |
| `messages` | `NotificationItem[]` | 否 | 外部直接注入的消息列表（若不走内置 API） |
