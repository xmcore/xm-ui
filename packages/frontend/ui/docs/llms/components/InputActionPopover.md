# InputActionPopover

- 分类：表单输入
- 源码：`src/components/InputActionPopover.tsx`

```ts
import { InputActionPopover } from '@xmcore/ui'
```

| Prop | Type | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `open` | `boolean` | 是 |  |
| `onOpenChange` | `(open: boolean) => void` | 是 |  |
| `actions` | `InputPopoverActionItem[]` | 是 |  |
| `onAction` | `(key: InputPopoverActionKey, e: MouseEvent) => void` | 是 |  |
| `children` | `JSX.Element` | 是 |  |
