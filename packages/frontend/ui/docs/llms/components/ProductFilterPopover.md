# ProductFilterPopover

- 分类：其他组件
- 源码：`src/components/ProFilterPopover/types.ts`

```ts
import { ProductFilterPopover } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 否 |  |
| `onChange` | `(val: string \| undefined) => void` | 是 |  |
| `label` | `string` | 否 |  |
| `options` | `SelectOption[] \| (() => SelectOption[])` | 否 |  |
| `allowedKeys` | `string[]` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `size` | `'sm' \| 'md'` | 否 |  |
