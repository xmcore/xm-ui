# SelectOptionsList

- 分类：表单输入
- 源码：`src/components/SelectOptionsList.tsx`

```ts
import { SelectOptionsList } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `SelectOption[]` | 是 |  |
| `resetKey` | `string` | 否 |  |
| `selectedValue` | `string` | 否 |  |
| `onChange` | `(value: string) => void` | 否 |  |
| `activeHoverVal` | `string \| null` | 是 |  |
| `setActiveHoverVal` | `(val: string \| null) => void` | 是 |  |
| `setOpen` | `(open: boolean) => void` | 是 |  |
| `onLoadMore` | `() => void` | 否 |  |
| `loadingMore` | `boolean` | 否 |  |
| `hasMore` | `boolean` | 否 |  |
