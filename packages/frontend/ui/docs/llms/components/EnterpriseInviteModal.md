# EnterpriseInviteModal

- 分类：其他组件
- 源码：`src/components/EnterpriseInviteModal/types.ts`

```ts
import { EnterpriseInviteModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `tenantId` | `string` | 否 |  |
| `tenantName` | `string` | 否 |  |
| `invitations` | `EnterpriseInvitationItem[]` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `onCreateInvite` | `(data: CreateInviteData) => Promise<EnterpriseInvitationItem \| void>` | 否 |  |
| `onRevokeInvite` | `(invitationId: string) => Promise<void>` | 否 |  |
| `onRefresh` | `() => void` | 否 |  |
| `buildInviteUrl` | `(token: string) => string` | 否 |  |
