# DateRangePicker

- 分类：表单输入
- 源码：`src/components/DateRangePicker.tsx`

```ts
import { DateRangePicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `startDate` | `string` | 是 |  |
| `endDate` | `string` | 是 |  |
| `onChange` | `(startDate: string, endDate: string) => void` | 否 |  |
| `onStartDateChange` | `(val: string) => void` | 否 |  |
| `onEndDateChange` | `(val: string) => void` | 否 |  |
| `placeholderStart` | `string` | 否 |  |
| `placeholderEnd` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `clearable` | `boolean` | 否 |  |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 |  |
| `class` | `string` | 否 |  |
| `showPresets` | `boolean` | 否 | Whether to show quick presets (e.g., Today, Last 7 Days, Last 30 Days) |
