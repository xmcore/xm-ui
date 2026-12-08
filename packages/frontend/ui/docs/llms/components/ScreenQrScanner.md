# ScreenQrScanner

- 分类：其他组件
- 源码：`src/components/ScreenQrScanner/types.ts`

```ts
import { ScreenQrScanner } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 | 是否激活透明扫码模式 |
| `onClose` | `() => void` | 是 | 关闭或取消扫码回调 |
| `onSuccess` | `(content: string) => void` | 是 | 识别成功回调，返回二维码解码内容 (如微信登录授权 URL) |
| `size` | `number` | 否 | 取景器宽度 (默认 280px) |
| `brandColor` | `string` | 否 | 自定义品牌色 (默认继承 var(--brand, #07c160)) |
| `hint` | `string` | 否 | 扫码提示主文案 |
| `intervalMs` | `number` | 否 | 探测轮询间隔 (毫秒，默认 200ms) |
