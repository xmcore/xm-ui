# DatePicker

- 分类：表单输入
- 源码：`src/components/DatePicker.tsx`

```ts
import { DatePicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 是 |  |
| `onChange` | `(val: string) => void` | 是 |  |
| `placeholder` | `string` | 否 |  |
| `minDate` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `onOpen` | `() => void` | 否 |  |
| `class` | `string` | 否 |  |
| `clearable` | `boolean` | 否 |  |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 |  |
| `prompt` | `string` | 否 | 内置提示标签（如“日期:”），显示在值之前，用于紧凑布局 |
