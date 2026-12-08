# InviteHistory

- 分类：其他组件
- 源码：`src/components/EnterpriseInviteModal/InviteHistory.tsx`

```ts
import { InviteHistory } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `invitations` | `EnterpriseInvitationItem[]` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `onRevoke` | `(invitationId: string) => Promise<void>` | 是 |  |
| `onCopyLink` | `(inv: EnterpriseInvitationItem) => void` | 是 |  |
