# Form

- 分类：表单输入
- 源码：`src/components/Form/Form.tsx`

```ts
import { Form } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `form` | `ReturnType<typeof createForm<T>>[1]` | 否 | 外部操控句柄（来自 createForm） |
| `initialValues` | `Partial<T>` | 否 | 初始值 |
| `validate` | `Validator<T>` | 否 | 校验规则 |
| `onSubmit` | `(values: T) => void \| Promise<void>` | 是 | 提交回调 |
| `onError` | `(errors: Partial<Record<keyof T, string>>) => void` | 否 | 校验失败回调 |
