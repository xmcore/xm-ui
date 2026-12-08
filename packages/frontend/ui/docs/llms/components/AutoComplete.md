# AutoComplete

- 分类：其他组件
- 源码：`src/components/AutoComplete.tsx`

```ts
import { AutoComplete } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 否 |  |
| `options` | `AutoCompleteOption[]` | 否 |  |
| `placeholder` | `string` | 否 |  |
| `onChange` | `(value: string) => void` | 否 |  |
| `onSelect` | `(value: string, option: AutoCompleteOption) => void` | 否 |  |
| `onSearch` | `(value: string) => void` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `filterOption` | `boolean \| ((inputValue: string, option: AutoCompleteOption) => boolean)` | 否 | 自定义建议匹配规则，默认模糊匹配 |
