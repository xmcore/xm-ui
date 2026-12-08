# ListOpsBar

- 分类：其他组件
- 源码：`src/components/ListOpsBar.tsx`

```ts
import { ListOpsBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `leading` | `JSX.Element` | 否 | 左侧：全选/反选等批量区（BatchSelectGroup / BatchActionBar） |
| `filters` | `JSX.Element` | 否 | 筛选区：推荐直接挂 `<ProFilterGroup fields={...} values={...} onChange={...} />`。 fields 为数据驱动声明（select / input 搜索 / status / date-range / product / user）， 追加筛选项只需往 fields 数组多推一条，无需改布局。 |
| `search` | `JSX.Element` | 否 |  |
| `trailing` | `JSX.Element` | 否 | 最右业务动作（新建、同步、中枢入口等） |
| `class` | `string` | 否 |  |
