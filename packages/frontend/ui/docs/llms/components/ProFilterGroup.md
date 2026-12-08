# ProFilterGroup

- 分类：其他组件
- 源码：`src/components/ProFilterPopover/types.ts`

```ts
import { ProFilterGroup } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `fields` | `ProTableFilterField[]` | 是 |  |
| `values` | `Record<string, string \| undefined>` | 是 |  |
| `onChange` | `(next: Record<string, string \| undefined>) => void` | 是 |  |
| `onReset` | `() => void` | 否 |  |
| `defaultValues` | `Record<string, string \| undefined>` | 否 | 各字段缺省值：与之相等时不视为「已激活」（不点亮触发器、不计入重置计数）。 排序场景常传 `{ sort: 'created_desc' }`，清除时业务侧应回写到该缺省。 |
| `size` | `'sm' \| 'md'` | 否 |  |
| `class` | `string` | 否 |  |
