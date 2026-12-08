# ShareModal

- 分类：其他组件
- 源码：`src/components/ShareModal/types.ts`

```ts
import { ShareModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 | 弹窗是否开启 |
| `onClose` | `() => void` | 是 | 关闭回调 |
| `title` | `string` | 否 | 弹窗标题 (默认: 资源公开分享与协同) |
| `shareUrl` | `string` | 是 | 分享落地页完整 URL |
| `shareTitle` | `string` | 是 | 分享资源展示标题 |
| `shareDesc` | `string` | 否 | 分享补充描述或副标题 |
| `coverUrl` | `string` | 否 | 分享封面图或缩略图 DataURL |
| `productKey` | `string` | 否 | 归属产品 slug (如: xm-pack, 某产品) |
| `brandColor` | `string` | 否 | 强调色 (如: #d97706) |
| `hasPassword` | `boolean` | 否 | 是否启用访问密码 |
| `password` | `string` | 否 | 默认访问密码 |
| `validDays` | `number` | 否 | 有效天数 (1, 7, 30 或 0 代表永久) |
| `onChangeOptions` | `(opts: { password?: string; validDays?: number }) => void` | 否 | 密码或时效变更回调 |
