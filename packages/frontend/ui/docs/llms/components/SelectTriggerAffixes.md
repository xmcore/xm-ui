# SelectTriggerAffixes

- 分类：表单输入
- 源码：`src/components/SelectTriggerAffixes.tsx`

```ts
import { SelectTriggerAffixes } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `disabled` | `boolean` | 否 |  |
| `onRefresh` | `() => void` | 否 |  |
| `refreshing` | `boolean` | 否 |  |
| `refreshTooltip` | `string` | 否 |  |
| `suffix` | `JSX.Element` | 否 |  |
| `clearable` | `boolean` | 否 |  |
| `value` | `string` | 否 |  |
| `onChange` | `(value: string) => void` | 否 |  |
| `variant` | `'trigger' \| 'combobox'` | 是 | 收起态含清除与下拉箭头；展开态仅刷新/后缀与收起箭头 |
| `open` | `boolean` | 否 |  |
| `onOpenChange` | `(open: boolean) => void` | 否 |  |
