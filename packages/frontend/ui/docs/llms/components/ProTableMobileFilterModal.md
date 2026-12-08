# ProTableMobileFilterModal

- 分类：数据展示
- 源码：`src/components/ProTableMobileFilterModal.tsx`

```ts
import { ProTableMobileFilterModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `fields` | `ProTableFilterField[]` | 是 |  |
| `values` | `Record<string, string \| undefined>` | 是 |  |
| `onChange` | `(next: Record<string, string \| undefined>) => void` | 是 |  |
| `onReset` | `() => void` | 否 |  |
