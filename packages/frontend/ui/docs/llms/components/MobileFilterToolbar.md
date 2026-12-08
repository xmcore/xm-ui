# MobileFilterToolbar

- 分类：其他组件
- 源码：`src/components/MobileFilterToolbar/types.ts`

```ts
import { MobileFilterToolbar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `search` | `string` | 否 |  |
| `onSearchChange` | `(val: string) => void` | 否 |  |
| `searchPlaceholder` | `string` | 否 |  |
| `filters` | `FilterDimension[]` | 否 |  |
| `viewMode` | `'grid' \| 'list'` | 否 |  |
| `onViewModeChange` | `(mode: 'grid' \| 'list') => void` | 否 |  |
| `selection` | `{ totalCount: number; selectedCount: number; onSelectAll: () => void; onInvertSelection: () => void; onClearSelection: () => void; batchActions?: JSX.Element; }` | 否 |  |
| `summaryText` | `string` | 否 |  |
| `extraActions` | `JSX.Element` | 否 |  |
| `mobileBreakpoint` | `number` | 否 |  |
| `class` | `string` | 否 |  |
