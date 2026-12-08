# Pagination

- 分类：导航布局
- 源码：`src/components/Pagination.tsx`

```ts
import { Pagination } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `current` | `number` | 否 |  |
| `page` | `number` | 否 |  |
| `total` | `number` | 是 |  |
| `pageSize` | `number` | 否 |  |
| `pageSizeOptions` | `number[]` | 否 |  |
| `onChange` | `(page: number) => void` | 否 |  |
| `onPageChange` | `(page: number) => void` | 否 |  |
| `onPageSizeChange` | `(pageSize: number) => void` | 否 |  |
| `class` | `string` | 否 |  |
