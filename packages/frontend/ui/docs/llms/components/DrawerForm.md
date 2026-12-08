# DrawerForm

- 分类：反馈交互
- 源码：`src/components/DrawerForm.tsx`

```ts
import { DrawerForm } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `title` | `string` | 是 |  |
| `open` | `boolean` | 是 |  |
| `onClose` | `() => void` | 是 |  |
| `size` | `'sm' \| 'md' \| 'lg' \| 'xl' \| 'full'` | 否 |  |
| `glass` | `boolean` | 否 |  |
| `initialValues` | `Partial<T>` | 否 |  |
| `validate` | `import('./Form').Validator<T>` | 否 |  |
| `onSubmit` | `(values: T) => void \| Promise<void>` | 是 |  |
| `loading` | `boolean` | 否 |  |
| `submitText` | `string` | 否 |  |
| `cancelText` | `string` | 否 |  |
| `children` | `JSX.Element` | 是 |  |
