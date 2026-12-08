# InputExpandModal

- 分类：表单输入
- 源码：`src/components/InputExpandModal.tsx`

```ts
import { InputExpandModal } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `title` | `string` | 否 |  |
| `label` | `string \| JSX.Element` | 否 |  |
| `value` | `string` | 是 |  |
| `onValueChange` | `(val: string) => void` | 是 |  |
| `onConfirm` | `() => void` | 是 |  |
| `placeholder` | `string` | 否 |  |
| `maxLength` | `number` | 否 |  |
| `tip` | `string` | 否 |  |
| `rows` | `number` | 否 |  |
