# DialogForm

- 分类：反馈交互
- 源码：`src/components/DialogForm.tsx`

```ts
import { DialogForm } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 |  |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | 否 | 弹窗宽度，默认 'md' |
| `initialValues` | `Partial<T>` | 否 |  |
| `validate` | `import('./Form').Validator<T>` | 否 |  |
| `onSubmit` | `(values: T) => void \| Promise<void>` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `submitText` | `string` | 否 |  |
| `cancelText` | `string` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
