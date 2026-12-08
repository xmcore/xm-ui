# ProTableFilterBar

- 分类：数据展示
- 源码：`src/components/ProTableFilterBar.tsx`

```ts
import { ProTableFilterBar } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `fields` | `ProTableFilterField[]` | 是 |  |
| `values` | `Record<string, string \| undefined>` | 是 |  |
| `onChange` | `(next: Record<string, string \| undefined>) => void` | 是 |  |
| `onReset` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
| `minimal` | `boolean` | 否 | 极简模式：无边框与内边距，用于与搜索框同行展示 |
| `layout` | `'horizontal' \| 'vertical'` | 否 | 布局模式：horizontal 横向并排（默认），vertical 纵向排列（弹窗/抽屉用） |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 | 控件尺寸，默认与 ProTable 搜索框对齐用 sm |
