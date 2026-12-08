# Cascader

- 分类：表单输入
- 源码：`src/components/cascaderTypes.ts`

```ts
import { Cascader } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `options` | `CascaderOption[]` | 是 |  |
| `value` | `(string \| number)[]` | 否 |  |
| `placeholder` | `string` | 否 |  |
| `onChange` | `(value: (string \| number)[], selectedOptions: CascaderOption[]) => void` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `clearable` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `expandTrigger` | `'click' \| 'hover'` | 否 |  |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | 否 |  |
| `style` | `JSX.CSSProperties` | 否 |  |
