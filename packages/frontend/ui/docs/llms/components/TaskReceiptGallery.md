# TaskReceiptGallery

- 分类：其他组件
- 源码：`src/components/TaskReceiptGallery.tsx`

```ts
import { TaskReceiptGallery } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `items` | `TaskReceiptItem[]` | 是 |  |
| `onVerify` | `(id: string) => void` | 否 |  |
| `onForward` | `(item: TaskReceiptItem) => void` | 否 |  |
| `onDelete` | `(id: string) => void` | 否 |  |
| `emptyTitle` | `string` | 否 |  |
| `emptyDescription` | `string` | 否 |  |
