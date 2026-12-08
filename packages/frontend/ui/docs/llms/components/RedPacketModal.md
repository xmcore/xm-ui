# RedPacketModal

- 分类：其他组件
- 源码：`src/components/RedPacketModal.tsx`

```ts
import { RedPacketModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `isGroup` | `boolean` | 否 |  |
| `balanceYuan` | `number` | 否 |  |
| `submitting` | `boolean` | 否 |  |
| `onSubmit` | `(payload: RedPacketSubmitPayload) => void \| Promise<void>` | 是 |  |
