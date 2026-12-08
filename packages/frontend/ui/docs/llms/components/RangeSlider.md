# RangeSlider

- 分类：表单输入
- 源码：`src/components/RangeSlider.tsx`

```ts
import { RangeSlider } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `value` | `number` | 是 |  |
| `min` | `number` | 否 |  |
| `max` | `number` | 否 |  |
| `step` | `number` | 否 |  |
| `size` | `'sm' \| 'md' \| 'lg'` | 否 |  |
| `color` | `string` | 否 |  |
| `onChange` | `(val: number) => void` | 否 |  |
| `onInput` | `(val: number) => void` | 否 |  |
| `label` | `string \| JSX.Element` | 否 |  |
| `description` | `string \| JSX.Element` | 否 |  |
| `valueFormat` | `(val: number) => string \| JSX.Element` | 否 |  |
| `class` | `string` | 否 |  |
| `hideValue` | `boolean` | 否 |  |
| `disabled` | `boolean` | 否 |  |
