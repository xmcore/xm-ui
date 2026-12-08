# PolishSuggestModal

- 分类：其他组件
- 源码：`src/components/CommentSection/PolishSuggestModal.tsx`

```ts
import { PolishSuggestModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `originalContent` | `string` | 是 |  |
| `polishedContent` | `string` | 是 |  |
| `violationWord` | `string \| null` | 否 |  |
| `loading` | `boolean` | 否 |  |
| `onAccept` | `(polished: string) => void` | 是 |  |
| `onCancel` | `() => void` | 是 |  |
