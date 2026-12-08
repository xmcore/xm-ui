# Checkbox

- 分类：表单输入
- 源码：`src/components/Checkbox.tsx`

```ts
import { Checkbox } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `checked` | `boolean` | 否 |  |
| `onChange` | `(checked: boolean) => void` | 否 |  |
| `label` | `string \| JSX.Element` | 否 |  |
| `description` | `string \| JSX.Element` | 否 |  |
| `disabled` | `boolean` | 否 |  |
| `class` | `string` | 否 |  |
| `children` | `JSX.Element` | 否 |  |
| `glass` | `boolean` | 否 | 是否开启毛玻璃/磨砂透光玻璃样式 (Glassmorphism)，默认 false |
