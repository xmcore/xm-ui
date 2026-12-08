# DownloadFilterBar

- 分类：其他组件
- 源码：`src/components/DownloadFilterBar.tsx`

```ts
import { DownloadFilterBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `activeFilter` | `string` | 是 |  |
| `onFilterChange` | `(filter: string) => void` | 是 |  |
| `searchKeyword` | `string` | 是 |  |
| `onSearchChange` | `(keyword: string) => void` | 是 |  |
| `counts` | `{ all: number downloading: number completed: number }` | 否 |  |
| `onNewTask` | `() => void` | 否 |  |
| `trailingExtra` | `JSX.Element` | 否 | 右侧工具区前置插槽（如视图切换），与「新建下载」同一行融入 |
