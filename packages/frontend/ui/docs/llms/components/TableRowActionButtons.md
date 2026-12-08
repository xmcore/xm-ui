# TableRowActionButtons

- 分类：数据展示
- 源码：`src/components/TableColumnKits/TableRowActionButtons.tsx`

```ts
import { TableRowActionButtons } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `row` | `T` | 是 |  |
| `actions` | `TableRowIconAction<T>[]` | 是 |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 |  |
| `maxVisible` | `number` | 否 | 常显上限；超出收纳到「更多」下拉（先按 when 过滤，再扣 pinEnd） |
| `pinEndIds` | `string[]` | 否 | 始终钉在末尾的操作 id（如 delete），不进下拉、不计入 maxVisible |
| `overflowLabel` | `string` | 否 |  |
| `overflowIcon` | `string` | 否 |  |
