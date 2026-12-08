# TimePicker

- 分类：表单输入
- 源码：`src/components/TimePicker/TimePicker.tsx`

```ts
import { TimePicker } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `string` | 否 |  |
| `onChange` | `(val: string) => void` | 否 |  |
| `placeholder` | `string` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `stepMinutes` | `number` | 否 | 弹层默认步长提示（可被用户偏好覆盖）；输入框始终自由录入不强制吸附 |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 |  |
