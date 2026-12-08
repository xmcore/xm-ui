# TreeSelect

- 分类：表单输入
- 源码：`src/components/TreeSelect.tsx`

```ts
import { TreeSelect } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `nodes` | `TreeNode[]` | 是 |  |
| `value` | `string` | 否 |  |
| `onChange` | `(value: string, node: TreeNode) => void` | 否 |  |
| `placeholder` | `string` | 否 |  |
| `label` | `string` | 否 |  |
| `error` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 |  |
| `clearable` | `boolean` | 否 |  |
| `prompt` | `string` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
| `separator` | `string` | 否 |  |
| `searchable` | `boolean` | 否 |  |
| `searchPlaceholder` | `string` | 否 |  |
| `showPath` | `boolean` | 否 |  |
| `onlySelectLeaf` | `boolean` | 否 |  |
