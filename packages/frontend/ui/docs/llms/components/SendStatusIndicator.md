# SendStatusIndicator

- 分类：其他组件
- 源码：`src/components/SendStatusIndicator.tsx`

```ts
import { SendStatusIndicator } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `status` | `SendStatus \| string` | 否 |  |
| `detail` | `string` | 否 | 失败原因的短文案，用于重试二次确认描述 |
| `retrying` | `boolean` | 否 | 重试中（禁用重复点击） |
| `onRetry` | `() => void` | 否 | 失败时展示重试入口；不传则只展示状态图标 |
| `class` | `string` | 否 |  |
