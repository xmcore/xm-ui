# AuditReviewPanel

- 分类：其他组件
- 源码：`src/components/SiteHosting/AuditReviewPanel.tsx`

```ts
import { AuditReviewPanel } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `item` | `AuditReviewItem \| null` | 是 |  |
| `canReview` | `boolean` | 否 |  |
| `submitting` | `boolean` | 否 |  |
| `onAction` | `(action: AuditActionType, reason: string) => void \| Promise<void>` | 否 |  |
| `onPreview` | `(item: AuditReviewItem) => void` | 否 |  |
| `class` | `string` | 否 |  |
