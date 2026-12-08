# FinderReportTable

- 分类：其他组件
- 源码：`src/components/MomentsFinderMarketing/FinderReportTable.tsx`

```ts
import { FinderReportTable } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `records` | `FinderActionRecord[]` | 是 |  |
| `total` | `number` | 是 |  |
| `page` | `number` | 是 |  |
| `pageSize` | `number` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `actionFilter` | `string` | 否 |  |
| `keyword` | `string` | 否 |  |
| `onPageChange` | `(page: number) => void` | 否 |  |
| `onActionFilterChange` | `(action: string) => void` | 否 |  |
| `onSearchChange` | `(kw: string) => void` | 否 |  |
| `onRefresh` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
