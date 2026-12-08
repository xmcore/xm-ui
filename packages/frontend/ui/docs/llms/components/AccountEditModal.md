# AccountEditModal

- 分类：其他组件
- 源码：`src/components/AccountEditModal.tsx`

```ts
import { AccountEditModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `slot` | `AccountEditSlotInfo \| null \| undefined` | 是 |  |
| `onSave` | `(slotId: string, info: { nickname: string; avatar: string; cookies: string }) => void` | 是 |  |
| `onStartLogin` | `(slotId: string) => void` | 否 |  |
